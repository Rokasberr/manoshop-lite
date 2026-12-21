const { getInquiryAnalysis, buildInquiryReply } = require("./webServiceInquiryReply");
const {
  getEmailTransport,
  getTransportConfig,
  isEmailTransportConfigured,
  normalizeEmailTransportError,
} = require("../utils/emailTransport");
const {
  isBrevoEmailConfigured,
  parseEmailIdentity,
  sendBrevoTransactionalEmail,
} = require("../utils/brevoEmail");

const TILVOMA_EMAIL = "info@tilvoma.lt";
const WEB_ORDERS_FROM_EMAIL = { name: "TILVOMA", email: TILVOMA_EMAIL };
const WEB_PUBLIC_URL = "https://tilvoma.lt";
const WEB_ADMIN_ORDERS_URL =
  process.env.WEB_ORDERS_ADMIN_URL?.trim() || "https://stilloak-studio.com/admin/web-orders";
const WEB_LOGO_URL = `${WEB_PUBLIC_URL}/tilvoma-mark.svg`;

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatPrice = (value) => {
  if (value === null || value === undefined || value === "") {
    return "Pagal poreikius";
  }

  const number = Number(value);
  if (!Number.isFinite(number)) {
    return String(value);
  }

  return `${new Intl.NumberFormat("lt-LT", { maximumFractionDigits: 2 }).format(number)} €`;
};

const getNotificationRecipient = () => {
  return parseEmailIdentity(process.env.TILVOMA_INQUIRY_NOTIFY_EMAIL).email || TILVOMA_EMAIL;
};

const buildBrandHeader = (eyebrow) => `
  <table role="presentation" align="center" style="width:100%;border-collapse:collapse;margin:0 0 28px;text-align:center;">
    <tr>
      <td style="width:54px;vertical-align:middle;">
        <img src="${escapeHtml(WEB_LOGO_URL)}" width="44" height="44" alt="" style="display:block;width:44px;height:44px;border:0;outline:none;text-decoration:none;" />
      </td>
      <td style="vertical-align:middle;padding-left:12px;text-align:center;">
        <div style="font-size:19px;line-height:1.1;font-weight:700;letter-spacing:-0.03em;color:#201d19;">TILVOMA</div>
        <div style="margin-top:5px;font-size:10px;line-height:1.3;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#8b7b6c;">${escapeHtml(eyebrow)}</div>
      </td>
    </tr>
  </table>
`;

const buildCustomerEmail = (request) => {
  const requestNumber = String(request.requestNumber || "").trim();
  const customerName = String(request.name || "").trim() || "kliente";
  const packageName = String(request.packageName || "").trim() || "Svetainės kūrimas";
  const basePrice = formatPrice(request.basePrice);
  const subject = `TILVOMA – gavome jūsų užklausą ${requestNumber}`;
  const text = [
    `Sveiki, ${customerName},`,
    "",
    "Ačiū už jūsų užklausą. Ją sėkmingai gavome ir užregistravome.",
    "",
    `Užklausos numeris: ${requestNumber}`,
    `Paketas: ${packageName}`,
    `Bazinė kaina: ${basePrice}`,
    request.budget ? `Nurodytas biudžetas: ${request.budget}` : null,
    "",
    "Peržiūrėsime projekto informaciją ir susisieksime dėl kitų žingsnių.",
    "",
    "TILVOMA",
    WEB_PUBLIC_URL,
  ]
    .filter(Boolean)
    .join("\n");

  const safeName = escapeHtml(customerName);
  const safeNumber = escapeHtml(requestNumber);
  const safePackage = escapeHtml(packageName);
  const safePrice = escapeHtml(basePrice);
  const safeBudget = escapeHtml(request.budget || "");

  const html = `
    <div style="margin:0;padding:28px 14px;background:#f5f0e9;font-family:Arial,Helvetica,sans-serif;color:#201d19;text-align:center;">
      <div style="max-width:640px;margin:0 auto;overflow:hidden;background:#fffdf9;border:1px solid #e5dbcf;border-radius:22px;box-shadow:0 14px 40px rgba(74,51,33,.08);text-align:center;">
        <div style="padding:30px 32px 10px;text-align:center;">
          ${buildBrandHeader("Užklausa sėkmingai gauta")}
          <div style="display:inline-block;margin:0 0 14px;padding:7px 11px;border-radius:999px;background:#f0e4d7;color:#765039;font-size:11px;font-weight:700;letter-spacing:.04em;">${safeNumber}</div>
          <h1 style="margin:0;font-size:30px;line-height:1.2;letter-spacing:-.035em;color:#201d19;text-align:center;">Ačiū, ${safeName}.</h1>
          <p style="margin:14px 0 0;font-size:15px;line-height:1.75;color:#665e56;text-align:center;">Jūsų užklausa jau mūsų sistemoje. Peržiūrėsime informaciją ir susisieksime dėl projekto apimties, termino bei kitų žingsnių.</p>
        </div>

        <div style="padding:20px 32px 30px;text-align:center;">
          <table role="presentation" style="width:100%;border-collapse:collapse;background:#f7f2ec;border:1px solid #ebe1d6;border-radius:16px;">
            <tr>
              <td style="padding:18px 20px 9px;color:#82766b;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.12em;text-align:center;">Pasirinktas paketas</td>
              <td style="padding:18px 20px 9px;color:#82766b;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.12em;text-align:center;">Kaina</td>
            </tr>
            <tr>
              <td style="padding:0 20px 18px;font-size:16px;font-weight:700;color:#2c2723;text-align:center;">${safePackage}</td>
              <td style="padding:0 20px 18px;font-size:16px;font-weight:700;color:#2c2723;text-align:center;">${safePrice}</td>
            </tr>
            ${safeBudget ? `<tr><td colspan="2" style="padding:14px 20px;border-top:1px solid #e7dbcf;font-size:13px;color:#665e56;text-align:center;"><strong>Nurodytas biudžetas:</strong> ${safeBudget}</td></tr>` : ""}
          </table>

          <div style="margin-top:22px;padding:18px 20px;border-left:3px solid #9a6744;background:#fbf7f2;border-radius:0 13px 13px 0;text-align:center;">
            <div style="font-size:12px;font-weight:700;color:#4c4037;">Kas toliau?</div>
            <div style="margin-top:6px;font-size:13px;line-height:1.7;color:#74685e;">1. Peržiūrime užklausą · 2. Susisiekiame · 3. Paruošiame konkretų pasiūlymą.</div>
          </div>
        </div>

        <div style="padding:18px 32px;background:#201d19;color:#d9cec2;font-size:11px;line-height:1.6;text-align:center;">
          TILVOMA · <a href="${escapeHtml(WEB_PUBLIC_URL)}" style="color:#f0d9c4;text-decoration:none;">tilvoma.lt</a>
        </div>
      </div>
    </div>
  `;

  return { subject, text, html };
};

const buildInquiryCustomerEmail = (request, reply) => {
  const english = request.inquiryLanguage === "en";
  if (!reply && !english) return buildCustomerEmail(request);

  const number = request.requestNumber;
  const name = request.name;
  const heading = english ? "We received your enquiry" : "Gavome jūsų užklausą";
  const subject = `TILVOMA – ${heading} ${number}`;
  const paragraphs = [
    english ? `Hello, ${name},` : `Sveiki, ${name},`,
    english ? `Thank you for your enquiry (${number}).` : `Ačiū už jūsų užklausą (${number}).`,
    reply?.summary,
    reply?.detail,
    reply?.estimate,
    ...(reply?.questions || []),
    english ? "You can reply to this email with any additional details." : "Papildomą informaciją galite pateikti atsakydami į šį laišką.",
    "TILVOMA",
  ].filter(Boolean);
  const text = [...paragraphs, WEB_PUBLIC_URL].join("\n\n");
  const html = `<div style="max-width:640px;margin:auto;padding:28px;font:16px/1.6 Arial,sans-serif;color:#201d19;">
    ${buildBrandHeader(heading)}
    ${paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
    <p><a href="${WEB_PUBLIC_URL}">tilvoma.lt</a></p>
  </div>`;
  return { subject, text, html };
};

const buildAdminEmail = (request) => {
  const requestNumber = String(request.requestNumber || "").trim();
  const customerName = String(request.name || "").trim();
  const packageName = String(request.packageName || "").trim() || "Svetainės kūrimas";
  const basePrice = formatPrice(request.basePrice);
  const subject = `Nauja TILVOMA užklausa – ${requestNumber}`;
  const text = [
    "Gauta nauja TILVOMA užklausa.",
    "",
    `Numeris: ${requestNumber}`,
    `Klientas: ${customerName}`,
    `El. paštas: ${request.email || "-"}`,
    `Telefonas: ${request.phone || "-"}`,
    `Įmonė: ${request.company || "-"}`,
    `Paketas: ${packageName}`,
    `Bazinė kaina: ${basePrice}`,
    request.budget ? `Biudžetas: ${request.budget}` : null,
    "",
    "Projekto aprašymas:",
    String(request.message || "-").trim(),
    "",
    "Užsakymas taip pat matomas Stilloak administravimo sistemoje.",
  ]
    .filter(Boolean)
    .join("\n");

  const rows = [
    ["Klientas", customerName || "-"],
    ["El. paštas", request.email || "-"],
    ["Telefonas", request.phone || "-"],
    ["Įmonė", request.company || "-"],
    ["Paketas", packageName],
    ["Bazinė kaina", basePrice],
    ...(request.budget ? [["Biudžetas", request.budget]] : []),
  ];

  const htmlRows = rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:9px 12px 9px 0;color:#81756a;font-size:12px;vertical-align:top;border-bottom:1px solid #eee5dc;">${escapeHtml(label)}</td>
          <td style="padding:9px 0;font-size:13px;font-weight:700;color:#2d2824;word-break:break-word;border-bottom:1px solid #eee5dc;">${escapeHtml(value)}</td>
        </tr>`
    )
    .join("");

  const html = `
    <div style="margin:0;padding:28px 14px;background:#f5f0e9;font-family:Arial,Helvetica,sans-serif;color:#201d19;text-align:left;">
      <div style="max-width:680px;margin:0 auto;overflow:hidden;background:#fffdf9;border:1px solid #e5dbcf;border-radius:22px;box-shadow:0 14px 40px rgba(74,51,33,.08);text-align:left;">
        <div style="padding:30px 32px;text-align:left;">
          ${buildBrandHeader("Naujas potencialus klientas")}

          <table role="presentation" style="width:100%;border-collapse:collapse;margin-bottom:20px;">
            <tr>
              <td style="vertical-align:middle;">
                <div style="display:inline-block;padding:7px 11px;border-radius:999px;background:#e9f3eb;color:#346142;font-size:11px;font-weight:700;">Nauja užklausa</div>
              </td>
              <td style="vertical-align:middle;text-align:right;font-family:monospace;font-size:12px;font-weight:700;color:#76685d;">${escapeHtml(requestNumber)}</td>
            </tr>
          </table>

          <h1 style="margin:0;font-size:28px;line-height:1.2;letter-spacing:-.035em;color:#201d19;text-align:left;">${escapeHtml(customerName || "Naujas klientas")}</h1>
          <p style="margin:10px 0 22px;font-size:14px;line-height:1.65;color:#6c6259;text-align:left;">Gauta nauja svetainės kūrimo užklausa. Žemiau — svarbiausia informacija vienoje vietoje.</p>

          <div style="padding:4px 20px 8px;background:#f8f3ed;border:1px solid #e9dfd4;border-radius:16px;">
            <table role="presentation" style="width:100%;border-collapse:collapse;">${htmlRows}</table>
          </div>

          <div style="margin-top:20px;padding:19px 20px;background:#211e1a;border-radius:16px;color:#fffaf5;">
            <div style="font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#cbb9aa;">Projekto aprašymas</div>
            <div style="margin-top:9px;white-space:pre-wrap;font-size:14px;line-height:1.7;color:#f0e7df;text-align:left;word-break:break-word;">${escapeHtml(request.message || "-")}</div>
          </div>

          <table role="presentation" style="width:100%;border-collapse:collapse;margin-top:22px;">
            <tr>
              <td style="padding-right:8px;">
                <a href="${escapeHtml(WEB_ADMIN_ORDERS_URL)}" style="display:block;padding:13px 16px;border-radius:11px;background:#68462f;color:#fffaf5;text-align:center;text-decoration:none;font-size:13px;font-weight:700;">Atidaryti CRM</a>
              </td>
              <td style="padding-left:8px;">
                <a href="mailto:${escapeHtml(request.email || "")}" style="display:block;padding:12px 16px;border:1px solid #d8c9bb;border-radius:11px;background:#fffdf9;color:#5a4638;text-align:center;text-decoration:none;font-size:13px;font-weight:700;">Atsakyti klientui</a>
              </td>
            </tr>
          </table>
        </div>

        <div style="padding:18px 32px;background:#f3ece4;color:#786d63;font-size:11px;line-height:1.6;">
          TILVOMA · Pranešimas apie užklausą
        </div>
      </div>
    </div>
  `;

  return { subject, text, html };
};

const sendThroughSmtp = async ({ to, replyTo, email }) => {
  const { socketTimeout = 15000 } = getTransportConfig();
  const transport = getEmailTransport();
  const maxWaitMs = Math.max(socketTimeout, 15000);
  let timeoutId = null;

  try {
    await Promise.race([
      transport.sendMail({
        from: { name: WEB_ORDERS_FROM_EMAIL.name, address: WEB_ORDERS_FROM_EMAIL.email },
        to,
        ...(replyTo ? { replyTo: { name: replyTo.name, address: replyTo.email } } : {}),
        subject: email.subject,
        text: email.text,
        html: email.html,
      }),
      new Promise((_, reject) => {
        timeoutId = setTimeout(() => {
          const error = new Error("SMTP serveris per ilgai neatsako.");
          error.statusCode = 504;
          reject(error);
        }, maxWaitMs);
      }),
    ]);
  } catch (error) {
    if (typeof transport.close === "function") {
      transport.close();
    }
    throw normalizeEmailTransportError(error);
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }

  return { sent: true, provider: "smtp" };
};

const sendTransactional = async ({ to, replyTo, email, tags }) => {
  if (isBrevoEmailConfigured()) {
    const result = await sendBrevoTransactionalEmail({
      to,
      replyTo,
      subject: email.subject,
      text: email.text,
      html: email.html,
      tags,
      senderOverride: WEB_ORDERS_FROM_EMAIL,
    });

    return { sent: true, provider: "brevo-api", messageId: result?.messageId || null };
  }

  if (!isEmailTransportConfigured()) {
    return { sent: false, skipped: true, reason: "email-not-configured" };
  }

  return sendThroughSmtp({ to, replyTo, email });
};

const sendAdminNotification = ({ to, replyTo, email, tags }) =>
  sendTransactional({ to, replyTo, email, tags: [...tags, "branded-html"] });

const PREPARATION_LEASE_MS = 120_000;

const claimableReply = (now = new Date()) => ({
  $or: [
    { "initialReply.state": "pending" },
    { "initialReply.state": "preparing", "initialReply.startedAt": { $lte: new Date(now.getTime() - PREPARATION_LEASE_MS) } },
  ],
});

const sendWebServiceRequestEmails = async (request, requestModel) => {
  const startedAt = new Date();
  if (requestModel) {
    const claim = await requestModel.updateOne(
      { _id: request._id, ...claimableReply(startedAt) },
      { $set: { "initialReply.state": "preparing", "initialReply.startedAt": startedAt } }
    );
    if (!claim.modifiedCount) return { sent: false, results: [] };
  }

  const analysis = await getInquiryAnalysis(request);
  const reply = buildInquiryReply(request, analysis);
  const customerEmail = buildInquiryCustomerEmail(request, reply);
  const filter = { _id: request._id, "initialReply.startedAt": startedAt };
  if (requestModel) {
    const ready = await requestModel.updateOne(
      { ...filter, "initialReply.state": "preparing" },
      { $set: {
        "initialReply.state": "sending",
        "initialReply.mode": reply ? "personalized" : "standard",
        "initialReply.subject": customerEmail.subject,
        "initialReply.text": customerEmail.text,
      } }
    );
    if (!ready.modifiedCount) return { sent: false, results: [] };
  }

  const results = await Promise.allSettled([
    sendTransactional({
      to: request.email,
      replyTo: WEB_ORDERS_FROM_EMAIL,
      email: customerEmail,
      tags: ["web-orders", "customer-confirmation", `web-inquiry-${request.requestNumber}`],
    }),
    sendAdminNotification({
      to: getNotificationRecipient(),
      replyTo: request.email ? { email: request.email, name: request.name || "" } : null,
      email: buildAdminEmail(request),
      tags: ["web-orders", "admin-notification"],
    }),
  ]);

  const customer = results[0].value;
  if (requestModel) {
    await requestModel.updateOne(
      { ...filter, "initialReply.state": "sending" },
      { $set: {
        "initialReply.state": customer?.sent ? "accepted" : "failed",
        ...(customer?.sent ? { "initialReply.submittedAt": new Date() } : {}),
        ...(customer?.messageId ? { "initialReply.messageId": customer.messageId } : {}),
      } }
    );
  }

  const failures = results.filter((result) => result.status === "rejected");
  if (failures.length) {
    const error = new Error(`Nepavyko išsiųsti ${failures.length} web užsakymo laiško(-ų).`);
    error.causes = failures.map((result) => result.reason);
    throw error;
  }
  return { sent: results.some((result) => result.value?.sent), results: results.map((result) => result.value) };
};

const startWebServiceInquiryReplyScheduler = (requestModel) => {
  let running = false;
  const run = async () => {
    if (running) return;
    running = true;
    try {
      const stale = new Date(Date.now() - PREPARATION_LEASE_MS);
      // A transport timeout can leave the outcome unknown. Never send that email again automatically.
      await requestModel.updateMany(
        { "initialReply.state": "sending", "initialReply.startedAt": { $lte: stale } },
        { $set: { "initialReply.state": "failed" } }
      );
      const pending = await requestModel.find(claimableReply()).sort({ createdAt: 1 }).limit(10);
      await Promise.all(pending.map((request) => sendWebServiceRequestEmails(request, requestModel).catch(() => {
        console.error("[web-orders] Nepavyko apdoroti pirminio atsakymo.", request.requestNumber);
      })));
    } catch {
      console.error("[web-orders] Nepavyko patikrinti laukiančių pirminių atsakymų.");
    } finally {
      running = false;
    }
  };
  setInterval(run, 30_000).unref();
};

module.exports = {
  buildAdminEmail,
  buildCustomerEmail,
  buildInquiryCustomerEmail,
  formatPrice,
  getNotificationRecipient,
  sendAdminNotification,
  sendWebServiceRequestEmails,
  startWebServiceInquiryReplyScheduler,
};
