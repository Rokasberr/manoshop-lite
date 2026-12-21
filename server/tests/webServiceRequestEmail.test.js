const assert = require("node:assert/strict");
const test = require("node:test");

const {
  buildAdminEmail,
  buildCustomerEmail,
  buildInquiryCustomerEmail,
  formatPrice,
  getNotificationRecipient,
  sendWebServiceRequestEmails,
} = require("../services/webServiceRequestEmailService");

const { buildInquiryReply, getInquiryAnalysis } = require("../services/webServiceInquiryReply");

const makeRequest = (overrides = {}) => ({
  requestNumber: "WEB-2026-ABC12345",
  name: "Rokas Test",
  email: "client@example.test",
  phone: "+37060000000",
  company: "UAB Test",
  packageName: "Business",
  basePrice: 599,
  budget: "",
  message: "Reikia reprezentacinės svetainės su kontaktų forma ir aiškiu paslaugų pristatymu.",
  ...overrides,
});

test("customer confirmation contains request number, package, price and brand", () => {
  const email = buildCustomerEmail(makeRequest());

  assert.match(email.subject, /TILVOMA.*WEB-2026-ABC12345/);
  assert.match(email.html, /https:\/\/tilvoma\.lt/);
  assert.doesNotMatch(email.html, /stilloak/i);
  assert.match(email.text, /Business/);
  assert.match(email.text, /599/);
  assert.match(email.html, /Užklausa sėkmingai gauta/);
  assert.match(email.html, /WEB-2026-ABC12345/);
  assert.match(email.html, /tilvoma-mark\.svg/);
});

test("admin notification contains customer contact details and project description", () => {
  const email = buildAdminEmail(makeRequest());

  assert.match(email.subject, /Nauja TILVOMA užklausa/);
  assert.match(email.text, /client@example\.test/);
  assert.match(email.text, /\+37060000000/);
  assert.match(email.html, /UAB Test/);
  assert.match(email.html, /reprezentacinės svetainės/);
  assert.match(email.html, /tilvoma-mark\.svg/);
});

test("email html escapes customer supplied markup while allowing trusted brand markup", () => {
  const request = makeRequest({
    name: '<script>alert("x")</script>',
    company: "A&B <b>Test</b>",
    message: "<img src=x onerror=alert(1)> normalus projekto aprašymas",
  });

  const customer = buildCustomerEmail(request);
  const admin = buildAdminEmail(request);

  assert.doesNotMatch(customer.html, /<script>alert/i);
  assert.doesNotMatch(admin.html, /<img\s+src=x/i);
  assert.match(customer.html, /&lt;script&gt;/i);
  assert.match(admin.html, /&lt;img src=x onerror=alert\(1\)&gt;/i);
});

test("custom project price is rendered as pagal poreikius", () => {
  assert.equal(formatPrice(null), "Pagal poreikius");
  assert.match(formatPrice(999), /999/);
});

test("explicit web order notification recipient overrides the Tilvoma inbox", () => {
  const original = process.env.TILVOMA_INQUIRY_NOTIFY_EMAIL;
  process.env.TILVOMA_INQUIRY_NOTIFY_EMAIL = "orders@example.test";

  try {
    assert.equal(getNotificationRecipient(), "orders@example.test");
  } finally {
    if (original === undefined) {
      delete process.env.TILVOMA_INQUIRY_NOTIFY_EMAIL;
    } else {
      process.env.TILVOMA_INQUIRY_NOTIFY_EMAIL = original;
    }
  }
});

test("request emails use the Tilvoma sender and inbox despite legacy server settings", async (context) => {
  const values = {
    BREVO_API_KEY: "test-key",
    EMAIL_FROM: "Stilloak Studio <old@example.test>",
    WEB_ORDERS_FROM_EMAIL: "Stilloak Studio <old@example.test>",
    WEB_ORDERS_NOTIFY_EMAIL: "legacy@example.test",
    TILVOMA_INQUIRY_NOTIFY_EMAIL: "",
  };
  const original = Object.fromEntries(Object.keys(values).map((key) => [key, process.env[key]]));
  Object.assign(process.env, values);
  context.after(() => {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  const messages = [];
  context.mock.method(globalThis, "fetch", async (_url, options) => {
    messages.push(JSON.parse(options.body));
    return { ok: true, json: async () => ({ messageId: "test-message" }) };
  });

  const result = await sendWebServiceRequestEmails(makeRequest());
  assert.equal(result.sent, true);
  assert.equal(messages.length, 2);
  const customer = messages.find(({ to }) => to[0].email === "client@example.test");
  const admin = messages.find(({ to }) => to[0].email === "info@tilvoma.lt");
  const sender = { email: "info@tilvoma.lt", name: "TILVOMA" };
  assert.deepEqual(customer.sender, sender);
  assert.deepEqual(customer.replyTo, sender);
  assert.deepEqual(admin.sender, sender);
  assert.equal(admin.replyTo.email, "client@example.test");
});



const sampleAnalysis = { clearScope: true, standardScope: true, features: ["contacts"], questions: ["content"] };

test("estimates are controlled by the service and package, with localized questions", () => {
  const request = makeRequest({ inquiryService: "website", packageId: "start" });
  const reply = buildInquiryReply(request, sampleAnalysis);
  assert.match(reply.estimate, /1–2 sav/);
  assert.match(reply.detail, /kontaktų forma/);
  assert.equal(reply.questions.length, 1);
  const business = buildInquiryReply({ ...request, packageId: "business", inquiryLanguage: "en" }, sampleAnalysis);
  assert.match(business.estimate, /2–3 weeks/);
  assert.match(business.questions[0], /copy and images/);
  assert.doesNotMatch(buildInquiryReply({ ...request, inquiryService: "shop" }, sampleAnalysis).estimate, /\d/);
  assert.doesNotMatch(buildInquiryReply(request, { ...sampleAnalysis, clearScope: false }).estimate, /\d/);
  assert.match(buildInquiryCustomerEmail({ ...request, inquiryLanguage: "en" }, null).subject, /We received your enquiry/);
});

test("inquiry model receives the brief rather than contact fields and falls back on invalid output", async (context) => {
  const environment = { TILVOMA_INQUIRY_AI_ENABLED: "true", OPENAI_API_KEY: "test-key" };
  const old = Object.fromEntries(Object.keys(environment).map((key) => [key, process.env[key]]));
  Object.assign(process.env, environment);
  context.after(() => {
    for (const [key, value] of Object.entries(old)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  const request = makeRequest({
    inquiryService: "website",
    message: "Paslauga – svetainė\n\nReikia svetainės, rašykite secret@example.test arba +37060000000.",
  });
  const invalidModel = async (_url, options) => {
    const body = JSON.parse(options.body);
    assert.equal(body.store, false);
    assert.equal(body.text.format.type, "json_schema");
    assert.doesNotMatch(body.input, /secret@example|37060000000|Rokas Test|client@example/);
    return { ok: true, json: async () => ({ status: "incomplete" }) };
  };
  assert.equal(await getInquiryAnalysis(request, invalidModel), null);
  const model = async () => ({ ok: true, json: async () => ({
    status: "completed",
    output: [{ content: [{ type: "output_text", text: JSON.stringify(sampleAnalysis) }] }],
  }) });
  assert.deepEqual(await getInquiryAnalysis(request, model), sampleAnalysis);
  assert.match(buildInquiryCustomerEmail(request, null).subject, /gavome jūsų užklausą/);
});

test("concurrent delivery attempts claim one initial customer email", async (context) => {
  const environment = { EMAIL_FROM: "TILVOMA <info@tilvoma.lt>", BREVO_API_KEY: "test-key", TILVOMA_INQUIRY_AI_ENABLED: "false" };
  const old = Object.fromEntries(Object.keys(environment).map((key) => [key, process.env[key]]));
  Object.assign(process.env, environment);
  context.after(() => {
    for (const [key, value] of Object.entries(old)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  let state = "pending";
  let savedReply;
  const requestModel = {
    updateOne: async (filter, update) => {
      const expected = filter.$or ? "pending" : filter["initialReply.state"];
      if (expected !== state) return { modifiedCount: 0 };
      state = update.$set["initialReply.state"];
      if (state === "sending") savedReply = update.$set;
      return { modifiedCount: 1 };
    },
  };
  const messages = [];
  context.mock.method(globalThis, "fetch", async (_url, options) => {
    messages.push(JSON.parse(options.body));
    return { ok: true, json: async () => ({ messageId: "test-message" }) };
  });
  const request = makeRequest({ _id: "test-inquiry", inquiryService: "website" });
  await Promise.all([sendWebServiceRequestEmails(request, requestModel), sendWebServiceRequestEmails(request, requestModel)]);
  assert.equal(messages.filter(({ tags }) => tags.includes("customer-confirmation")).length, 1);
  assert.equal(messages.filter(({ tags }) => tags.includes("admin-notification")).length, 1);
  assert.equal(state, "accepted");
  assert.match(savedReply["initialReply.text"], /WEB-2026-ABC12345/);
});
