const BOOKING_PATH = "/api/booking";
const RESEND_URL = "https://api.resend.com/emails";
const TURNSTILE_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MAX_BODY_BYTES = 16_384;
const MAX_MESSAGE_LENGTH = 2_000;
const SERVICES = new Set([
  "Collision & Body Repair",
  "Premium Custom Paint",
  "Frame Straightening",
  "Paintless Dent Removal",
  "Polish",
  "Mechanical Repair",
  "Not Sure Yet",
]);

function allowedOrigins(env) {
  return new Set(
    String(env.ALLOWED_ORIGINS || "")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
  );
}

function corsHeaders(origin) {
  return new Headers({
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    Vary: "Origin",
    "Access-Control-Allow-Origin": origin,
  });
}

function jsonResponse(origin, status, payload) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: corsHeaders(origin),
  });
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

function isValidEmail(value) {
  return (
    typeof value === "string" &&
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  );
}

function normalizePhone(value) {
  const trimmed = value.trim();
  if (!/^[+0-9 ().-]*$/.test(trimmed)) return "";
  const digits = trimmed.replace(/\D/g, "");
  return trimmed.startsWith("+") ? `+${digits}` : digits;
}

function validateBooking(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Invalid booking request." };
  }
  if (
    (body.message !== undefined && typeof body.message !== "string") ||
    (body.website !== undefined && typeof body.website !== "string")
  ) {
    return { error: "Invalid booking request." };
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const phone =
    typeof body.phone === "string" ? normalizePhone(body.phone) : "";
  const service = typeof body.service === "string" ? body.service : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const turnstileToken =
    typeof body.turnstileToken === "string" ? body.turnstileToken.trim() : "";
  const website = typeof body.website === "string" ? body.website.trim() : "";

  if (website) return { error: "Invalid booking request." };
  if (!name || name.length > 120) {
    return { error: "Enter a name of 1 to 120 characters." };
  }
  if (!isValidEmail(email)) {
    return { error: "Enter a valid email address." };
  }
  if (!/^\+?[0-9]{7,15}$/.test(phone)) {
    return { error: "Enter a valid phone number using 7 to 15 digits." };
  }
  if (!SERVICES.has(service)) {
    return { error: "Choose a valid service." };
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return { error: "Keep vehicle details and notes under 2,000 characters." };
  }
  if (!turnstileToken || turnstileToken.length > 2_048) {
    return { error: "Complete the spam protection check and try again." };
  }

  return {
    booking: { name, email, phone, service, message, turnstileToken },
  };
}

async function verifyTurnstile(token, request, origin, secret) {
  const formData = new URLSearchParams({ secret, response: token });
  const remoteIp = request.headers.get("CF-Connecting-IP");
  if (remoteIp) formData.set("remoteip", remoteIp);

  let response;
  try {
    response = await fetch(TURNSTILE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData,
    });
  } catch {
    return "unavailable";
  }
  if (!response.ok) return "unavailable";

  let result;
  try {
    result = await response.json();
  } catch {
    return "unavailable";
  }

  let expectedHostname;
  try {
    expectedHostname = new URL(origin).hostname;
  } catch {
    return "invalid";
  }

  return result.success === true && result.hostname === expectedHostname
    ? "valid"
    : "invalid";
}

function emailHtml(booking, submittedAt, includeMessage) {
  const name = escapeHtml(booking.name);
  const email = escapeHtml(booking.email);
  const phone = escapeHtml(booking.phone);
  const service = escapeHtml(booking.service);
  const message = escapeHtml(booking.message);
  const timestamp = escapeHtml(submittedAt);
  const details =
    includeMessage && message
      ? `<p><strong>Vehicle details:</strong><br>${message.replace(/\n/g, "<br>")}</p>`
      : "";

  return `
   <div style="margin:0;padding:0;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
      <div style="max-width:620px;margin:0 auto;padding:40px 20px;">
        
        <div style="background:#111827;border-radius:14px 14px 0 0;padding:28px 32px;">
          <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;">
            E.H. Auto Repair
          </h1>
          <p style="margin:8px 0 0;color:#d1d5db;font-size:14px;">
            Professional automotive service & repair
          </p>
        </div>

        <div style="background:#ffffff;padding:32px;border-radius:0 0 14px 14px;">
          
          <div style="margin-bottom:28px;">
            <h2 style="margin:0 0 10px;color:#111827;font-size:22px;">
              Booking Request Received
            </h2>
            <p style="margin:0;color:#6b7280;font-size:15px;line-height:1.6;">
              Hi ${name}, thank you for choosing E.H. Auto Repair.
              We’ve received your service request and our team will contact
              you shortly to confirm the appointment.
            </p>
          </div>

          <div style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:10px;padding:22px;margin-bottom:24px;">
            <h3 style="margin:0 0 18px;color:#111827;font-size:16px;">
              Booking Details
            </h3>

            <table style="width:100%;border-collapse:collapse;font-size:14px;">
              <tr>
                <td style="padding:8px 0;color:#6b7280;width:35%;">Service</td>
                <td style="padding:8px 0;color:#111827;font-weight:600;">
                  ${service}
                </td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#6b7280;">Requested Time</td>
                <td style="padding:8px 0;color:#111827;font-weight:600;">
                  ${timestamp}
                </td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#6b7280;">Phone</td>
                <td style="padding:8px 0;color:#111827;font-weight:600;">
                  ${phone}
                </td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#6b7280;">Email</td>
                <td style="padding:8px 0;color:#111827;font-weight:600;">
                  ${email}
                </td>
              </tr>
            </table>
          </div>

          ${
            details
              ? `
                <div style="margin-bottom:24px;">
                  <h3 style="margin:0 0 8px;color:#111827;font-size:16px;">
                    Additional Information
                  </h3>
                  <p style="margin:0;background:#f8fafc;border-left:4px solid #ef4444;padding:14px 16px;color:#4b5563;font-size:14px;line-height:1.6;">
                    ${details}
                  </p>
                </div>
              `
              : ""
          }

          <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;padding:16px;margin-bottom:26px;">
            <p style="margin:0;color:#9a3412;font-size:14px;line-height:1.6;">
              <strong>Next step:</strong> This is a booking request, not yet a
              confirmed appointment. Our team will contact you to confirm the
              date and time.
            </p>
          </div>

          <p style="margin:0;color:#4b5563;font-size:14px;line-height:1.6;">
            We appreciate the opportunity to service your vehicle and look
            forward to helping keep you safely on the road.
          </p>

          <p style="margin:24px 0 0;color:#111827;font-size:14px;">
            Best regards,<br>
            <strong>E.H. Auto Repair Team</strong>
          </p>

        </div>

        <div style="text-align:center;padding:20px 10px;color:#9ca3af;font-size:12px;">
          <p style="margin:0;">
            © ${new Date().getFullYear()} E.H. Auto Repair. All rights reserved.
          </p>
        </div>

      </div>
    </div>
  `;
}

async function sendEmail(env, payload) {
  let response;
  try {
    response = await fetch(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    console.error("Resend request could not be reached.");
    return false;
  }

  if (!response.ok) {
    console.error("Resend request failed with status", response.status);
    return false;
  }
  return true;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const origins = allowedOrigins(env);
    if (!origin || !origins.has(origin)) {
      return Response.json(
        {
          success: false,
          errorMessage: "This website is not allowed to submit bookings.",
        },
        { status: 403, headers: { "Cache-Control": "no-store" } },
      );
    }

    if (new URL(request.url).pathname !== BOOKING_PATH) {
      return jsonResponse(origin, 404, {
        success: false,
        errorMessage: "Not found.",
      });
    }
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== "POST") {
      return jsonResponse(origin, 405, {
        success: false,
        errorMessage: "Method not allowed.",
      });
    }
    if (
      !request.headers
        .get("Content-Type")
        ?.toLowerCase()
        .includes("application/json")
    ) {
      return jsonResponse(origin, 415, {
        success: false,
        errorMessage: "Send the booking as JSON.",
      });
    }
    if (
      !env.RESEND_API_KEY ||
      !isValidEmail(env.COMPANY_ADMIN_EMAIL) ||
      !isValidEmail(env.RESEND_FROM_EMAIL) ||
      !env.TURNSTILE_SECRET_KEY
    ) {
      return jsonResponse(origin, 503, {
        success: false,
        errorMessage:
          "Online booking is not configured yet. Please call us directly.",
      });
    }

    const contentLength = Number(request.headers.get("Content-Length"));
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      return jsonResponse(origin, 413, {
        success: false,
        errorMessage: "The booking request is too large.",
      });
    }

    let bodyText;
    try {
      bodyText = await request.text();
    } catch {
      return jsonResponse(origin, 400, {
        success: false,
        errorMessage: "Could not read the booking request.",
      });
    }
    if (new TextEncoder().encode(bodyText).byteLength > MAX_BODY_BYTES) {
      return jsonResponse(origin, 413, {
        success: false,
        errorMessage: "The booking request is too large.",
      });
    }

    let body;
    try {
      body = JSON.parse(bodyText);
    } catch {
      return jsonResponse(origin, 400, {
        success: false,
        errorMessage: "The booking request is not valid JSON.",
      });
    }

    const validation = validateBooking(body);
    if (validation.error) {
      return jsonResponse(origin, 400, {
        success: false,
        errorMessage: validation.error,
      });
    }

    const turnstileResult = await verifyTurnstile(
      validation.booking.turnstileToken,
      request,
      origin,
      env.TURNSTILE_SECRET_KEY,
    );
    if (turnstileResult === "unavailable") {
      return jsonResponse(origin, 503, {
        success: false,
        errorMessage:
          "Spam protection is temporarily unavailable. Please try again.",
      });
    }
    if (turnstileResult !== "valid") {
      return jsonResponse(origin, 400, {
        success: false,
        errorMessage: "Complete the spam protection check and try again.",
      });
    }

    const booking = validation.booking;
    const submittedAt = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date());

    const adminSent = await sendEmail(env, {
      from: `E.H. Auto Repair <${env.RESEND_FROM_EMAIL}>`,
      to: env.COMPANY_ADMIN_EMAIL,
      reply_to: booking.email,
      subject: `New booking request — ${booking.service}`,
      html: emailHtml(booking, submittedAt, true),
    });
    if (!adminSent) {
      return jsonResponse(origin, 502, {
        success: false,
        errorMessage:
          "We could not send your request. Please try again or call us directly.",
      });
    }

    const confirmationSent = await sendEmail(env, {
      from: `E.H. Auto Repair <${env.RESEND_FROM_EMAIL}>`,
      to: booking.email,
      reply_to: env.COMPANY_ADMIN_EMAIL,
      subject: `Booking request received — ${booking.service}`,
      html: emailHtml(booking, submittedAt, false),
    });
    if (!confirmationSent) {
      console.error(
        "The booking was delivered to the shop, but the customer confirmation failed.",
      );
    }

    return jsonResponse(origin, 200, {
      success: true,
      message:
        "Your request was received. Our team will contact you shortly to confirm the appointment.",
    });
  },
};
