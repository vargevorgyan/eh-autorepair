import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import worker from "./index.mjs";

const origin = "https://eh-autorepair.com";
const env = {
  ALLOWED_ORIGINS: origin,
  COMPANY_ADMIN_EMAIL: "shop@example.com",
  RESEND_API_KEY: "test-key",
  RESEND_FROM_EMAIL: "noreply@eh-autorepair.com",
  TURNSTILE_SECRET_KEY: "test-secret",
};
const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("allows preflight only from the configured site", async () => {
  const response = await worker.fetch(
    new Request("https://worker.example/api/booking", {
      method: "OPTIONS",
      headers: { Origin: origin },
    }),
    env,
  );

  assert.equal(response.status, 204);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), origin);
});

test("rejects unapproved origins without contacting providers", async () => {
  let fetchCalled = false;
  globalThis.fetch = async () => {
    fetchCalled = true;
    throw new Error("Unexpected provider call");
  };

  const response = await worker.fetch(
    new Request("https://worker.example/api/booking", {
      method: "POST",
      headers: {
        Origin: "https://attacker.example",
        "Content-Type": "application/json",
      },
      body: "{}",
    }),
    env,
  );

  assert.equal(response.status, 403);
  assert.equal(fetchCalled, false);
});

test("validates fields and rejects a missing Turnstile token", async () => {
  let fetchCalled = false;
  globalThis.fetch = async () => {
    fetchCalled = true;
    throw new Error("Unexpected provider call");
  };

  const response = await worker.fetch(
    new Request("https://worker.example/api/booking", {
      method: "POST",
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: "Customer",
        email: "customer@example.com",
        phone: "+19162565196",
        service: "Collision & Body Repair",
        message: "",
        website: "",
      }),
    }),
    env,
  );
  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.success, false);
  assert.match(result.errorMessage, /spam protection/i);
  assert.equal(fetchCalled, false);
});

test("verifies Turnstile and sends escaped booking emails through Resend", async () => {
  const sentEmails = [];
  globalThis.fetch = async (url, options) => {
    if (url === "https://challenges.cloudflare.com/turnstile/v0/siteverify") {
      assert.equal(options.method, "POST");
      return Response.json({ success: true, hostname: "eh-autorepair.com" });
    }
    if (url === "https://api.resend.com/emails") {
      sentEmails.push(JSON.parse(options.body));
      return Response.json({ id: "email-id" });
    }
    throw new Error(`Unexpected URL: ${url}`);
  };

  const response = await worker.fetch(
    new Request("https://worker.example/api/booking", {
      method: "POST",
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: "<img src=x onerror=alert(1)>",
        email: "customer@example.com",
        phone: "+19162565196",
        service: "Collision & Body Repair",
        message: "<script>alert(1)</script>",
        turnstileToken: "valid-token",
        website: "",
      }),
    }),
    env,
  );
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.success, true);
  assert.equal(sentEmails.length, 2);
  assert.equal(sentEmails[0].to, env.COMPANY_ADMIN_EMAIL);
  assert.match(sentEmails[0].html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(sentEmails[0].html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(sentEmails[0].html, /<script>alert/);
});

function bookingRequest(fields) {
  return new Request("https://worker.example/api/booking", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Customer",
      email: "customer@example.com",
      service: "Polish",
      message: "",
      website: "",
      turnstileToken: "valid-token",
      ...fields,
    }),
  });
}

function acceptProviders(sentEmails) {
  globalThis.fetch = async (url, options) => {
    if (url === "https://challenges.cloudflare.com/turnstile/v0/siteverify") {
      return Response.json({ success: true, hostname: "eh-autorepair.com" });
    }
    if (url === "https://api.resend.com/emails") {
      sentEmails.push(JSON.parse(options.body));
      return Response.json({ id: "email-id" });
    }
    throw new Error(`Unexpected URL: ${url}`);
  };
}

for (const phone of [
  "(916) 256-5196",
  "916-256-5196",
  "+1 916 256 5196",
  "916.256.5196",
]) {
  test(`accepts a phone number written as ${phone}`, async () => {
    const sentEmails = [];
    acceptProviders(sentEmails);

    const response = await worker.fetch(bookingRequest({ phone }), env);
    const result = await response.json();

    assert.equal(response.status, 200, result.errorMessage);
    assert.equal(sentEmails.length, 2);
  });
}

test("rejects a phone number without enough digits", async () => {
  acceptProviders([]);

  const response = await worker.fetch(
    bookingRequest({ phone: "call me" }),
    env,
  );
  const result = await response.json();

  assert.equal(response.status, 400);
  assert.match(result.errorMessage, /phone/i);
});

test("sends email from the shop's name, not a bare address", async () => {
  const sentEmails = [];
  acceptProviders(sentEmails);

  await worker.fetch(bookingRequest({ phone: "9162565196" }), env);

  assert.equal(
    sentEmails[0].from,
    "E.H. Auto Repair <noreply@eh-autorepair.com>",
  );
});

for (const service of ["Mechanical Repair", "Not Sure Yet"]) {
  test(`accepts a booking for ${service}`, async () => {
    const sentEmails = [];
    acceptProviders(sentEmails);

    const response = await worker.fetch(
      bookingRequest({ phone: "9162565196", service }),
      env,
    );
    const result = await response.json();

    assert.equal(response.status, 200, result.errorMessage);
    assert.equal(sentEmails[0].subject, `New booking request — ${service}`);
  });
}

test("the shop's email names the customer and does not thank the shop", async () => {
  const sentEmails = [];
  acceptProviders(sentEmails);

  await worker.fetch(
    bookingRequest({
      name: "Ana Petrosyan",
      phone: "9162565196",
      message: "Dent\non door",
    }),
    env,
  );
  const shopHtml = sentEmails[0].html;

  assert.match(
    shopHtml,
    />\s*Customer\s*<\/td>\s*<td[^>]*>\s*Ana Petrosyan\s*</,
  );
  assert.doesNotMatch(shopHtml, /thank you for choosing/i);
  assert.match(sentEmails[1].html, /Hi Ana Petrosyan, thank you for choosing/);
});

test("emails label the timestamp as when the request was sent, not a requested time", async () => {
  const sentEmails = [];
  acceptProviders(sentEmails);

  await worker.fetch(bookingRequest({ phone: "9162565196" }), env);

  for (const { html } of sentEmails) {
    assert.doesNotMatch(html, /Requested Time/i);
    assert.match(html, />\s*Sent\s*</);
  }
});

test("the customer's message is not wrapped in nested paragraphs", async () => {
  const sentEmails = [];
  acceptProviders(sentEmails);

  await worker.fetch(
    bookingRequest({ phone: "9162565196", message: "Dent\non door" }),
    env,
  );
  const shopHtml = sentEmails[0].html;

  assert.match(shopHtml, /Dent<br>on door/);
  assert.doesNotMatch(shopHtml, /<p[^>]*>\s*<p/);
});
