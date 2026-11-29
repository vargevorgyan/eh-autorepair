import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

interface BookingRequest {
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  service: string;
  message?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: BookingRequest = await request.json();
    console.log("Booking request received:", body);
    // Validate required fields
    if (!body.name || !body.email || !body.phone || !body.service) {
      return NextResponse.json(
        { errorMessage: "Missing required fields", success: false },
        { status: 400 },
      );
    }

    // Send confirmation email to customer
    await resend.emails.send({
      from: process.env.COMPANY_EMAIL || "noreply@eh-autorepair.com",
      to: body.email,
      subject: `Booking Request Received — ${body.service}`,
      html: `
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
              Hi ${body.name}, thank you for choosing E.H. Auto Repair.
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
                  ${body.service}
                </td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#6b7280;">Requested Time</td>
                <td style="padding:8px 0;color:#111827;font-weight:600;">
                  ${body.time}
                </td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#6b7280;">Phone</td>
                <td style="padding:8px 0;color:#111827;font-weight:600;">
                  ${body.phone}
                </td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#6b7280;">Email</td>
                <td style="padding:8px 0;color:#111827;font-weight:600;">
                  ${body.email}
                </td>
              </tr>
            </table>
          </div>

          ${
            body.message
              ? `
                <div style="margin-bottom:24px;">
                  <h3 style="margin:0 0 8px;color:#111827;font-size:16px;">
                    Additional Information
                  </h3>
                  <p style="margin:0;background:#f8fafc;border-left:4px solid #ef4444;padding:14px 16px;color:#4b5563;font-size:14px;line-height:1.6;">
                    ${body.message}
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
  `,
    });

    // Send notification email to admin
    await resend.emails.send({
      from: process.env.COMPANY_EMAIL || "noreply@eh-autorepair.com",
      to: `${process.env.COMPANY_ADMIN_EMAIL}`, // Send to the same email for testing; replace with admin email in production
      subject: `🚗 New Booking Request — ${body.service}`,
      html: `
    <div style="margin:0;padding:0;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
      <div style="max-width:650px;margin:0 auto;padding:30px 20px;">

        <div style="background:#111827;border-radius:14px 14px 0 0;padding:24px 28px;">
          <h1 style="margin:0;color:#ffffff;font-size:22px;">
            E.H. Auto Repair
          </h1>
          <p style="margin:7px 0 0;color:#d1d5db;font-size:13px;">
            New booking notification
          </p>
        </div>

        <div style="background:#ffffff;padding:28px;border-radius:0 0 14px 14px;">

          <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:16px;margin-bottom:24px;">
            <p style="margin:0;color:#065f46;font-size:14px;">
              <strong>New booking request received.</strong>
              Please review the customer details below and contact them to
              confirm the appointment.
            </p>
          </div>

          <h2 style="margin:0 0 18px;color:#111827;font-size:20px;">
            Customer & Booking Details
          </h2>

          <div style="border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;">
            <table style="width:100%;border-collapse:collapse;font-size:14px;">
              <tr>
                <td style="padding:14px 16px;background:#f9fafb;color:#6b7280;width:35%;border-bottom:1px solid #e5e7eb;">
                  Customer
                </td>
                <td style="padding:14px 16px;color:#111827;font-weight:600;border-bottom:1px solid #e5e7eb;">
                  ${body.name}
                </td>
              </tr>

              <tr>
                <td style="padding:14px 16px;background:#f9fafb;color:#6b7280;border-bottom:1px solid #e5e7eb;">
                  Service
                </td>
                <td style="padding:14px 16px;color:#111827;font-weight:600;border-bottom:1px solid #e5e7eb;">
                  ${body.service}
                </td>
              </tr>

              <tr>
                <td style="padding:14px 16px;background:#f9fafb;color:#6b7280;border-bottom:1px solid #e5e7eb;">
                  Requested Time
                </td>
                <td style="padding:14px 16px;color:#111827;font-weight:600;border-bottom:1px solid #e5e7eb;">
                  ${body.time}
                </td>
              </tr>

              <tr>
                <td style="padding:14px 16px;background:#f9fafb;color:#6b7280;border-bottom:1px solid #e5e7eb;">
                  Phone
                </td>
                <td style="padding:14px 16px;color:#111827;font-weight:600;border-bottom:1px solid #e5e7eb;">
                  ${body.phone}
                </td>
              </tr>

              <tr>
                <td style="padding:14px 16px;background:#f9fafb;color:#6b7280;">
                  Email
                </td>
                <td style="padding:14px 16px;color:#111827;font-weight:600;">
                  ${body.email}
                </td>
              </tr>
            </table>
          </div>

          ${
            body.message
              ? `
                <div style="margin-top:24px;">
                  <h3 style="margin:0 0 10px;color:#111827;font-size:16px;">
                    Customer Message
                  </h3>
                  <div style="background:#f8fafc;border-left:4px solid #ef4444;border-radius:4px;padding:15px 16px;color:#4b5563;font-size:14px;line-height:1.6;">
                    ${body.message}
                  </div>
                </div>
              `
              : ""
          }

          <div style="margin-top:26px;padding-top:20px;border-top:1px solid #e5e7eb;">
            <p style="margin:0;color:#6b7280;font-size:13px;line-height:1.5;">
              <strong>Action:</strong> Contact the customer to confirm
              availability and finalize the appointment.
            </p>
          </div>

        </div>

        <div style="text-align:center;padding:18px;color:#9ca3af;font-size:12px;">
          E.H. Auto Repair — Booking System
        </div>

      </div>
    </div>
  `,
    });

    return NextResponse.json(
      { message: "Booking created successfully", success: true },
      { status: 200 },
    );
  } catch (error) {
    console.error("Booking error:", error);
    return NextResponse.json(
      { errorMessage: "Failed to create booking", success: false },
      { status: 500 },
    );
  }
}
