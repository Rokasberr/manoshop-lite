const crypto = require("crypto");

const { getWebServicePlan } = require("../config/webServicePlans");
const WebServiceRequest = require("../models/WebServiceRequest");
const { STATUS_OPTIONS, CONTACT_TYPE_OPTIONS, PAYMENT_PLAN_OPTIONS, PROJECT_STAGE_OPTIONS, PROJECT_TASK_STATUS_OPTIONS } = require("../models/WebServiceRequest");
const { buildIdempotencyKey } = require("../services/stripeCheckoutService");
const { syncWebServiceDepositFromSession } = require("../services/webServiceDepositService");
const { syncWebServiceFinalPaymentFromSession } = require("../services/webServiceFinalPaymentService");
const { sendWebServiceFinalPaymentEmail } = require("../services/webServiceFinalPaymentEmailService");
const { sendWebServiceProposalEmail } = require("../services/webServiceProposalEmailService");
const { sendWebServiceRequestEmails } = require("../services/webServiceRequestEmailService");
const { INQUIRY_SERVICES } = require("../services/webServiceInquiryReply");
const { sendWebServiceProjectUpdateEmail } = require("../services/webServiceProjectUpdateEmailService");
const { sendWebServiceProjectFeedbackEmail } = require("../services/webServiceProjectFeedbackEmailService");
const { decryptProjectToken, encryptProjectToken } = require("../services/webServiceProjectTokenService");
const { deliverWebServiceTestContract } = require("../services/webServiceTestContractEmailService");
const { createHttpError } = require("../utils/httpError");
const { getWebServiceStripeClient } = require("../utils/stripeClient");
const { createWebServiceTestInvoicePdfBuffer } = require("../utils/webServiceTestInvoicePdf");
const { createWebServiceOfficialInvoicePdfBuffer } = require("../utils/webServiceOfficialInvoicePdf");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PROPOSAL_TOKEN_PATTERN = /^[a-f0-9]{64}$/i;
const INITIAL_FOLLOW_UP_HOURS = {
  start: 8,
  business: 4,
  pro: 2,
  custom: 2,
};
const DEFAULT_PROPOSAL_TERMS =
  "Darbų apimtis, terminas ir kaina galioja pagal šį pasiūlymą. Pagrindinis mokėjimo variantas – visa suma iškart; klientas taip pat gali pasirinkti du mokėjimus – avansą ir likutį. Darbai pradedami gavus sutartą pirmą mokėjimą. Papildomi darbai ar apimties pakeitimai derinami atskirai.";

const cleanString = (value, maxLength = 5000) =>
  String(value || "").trim().slice(0, maxLength);

const adminActor = (req) => ({
  actorName: cleanString(req.user?.name || "Administratorius", 160),
  actorEmail: cleanString(req.user?.email, 254).toLowerCase(),
});

const cleanAttribution = (raw = {}) => ({
  source: cleanString(raw.source, 100).toLowerCase() || "direct",
  medium: cleanString(raw.medium, 100).toLowerCase() || "none",
  campaign: cleanString(raw.campaign, 160),
  content: cleanString(raw.content, 160),
  term: cleanString(raw.term, 160),
  referrer: cleanString(raw.referrer, 500),
  landingPage: cleanString(raw.landingPage, 500),
  gclid: cleanString(raw.gclid, 200),
  fbclid: cleanString(raw.fbclid, 200),
});

const parseNullablePrice = (rawPrice, errorMessage) => {
  if (rawPrice === null || rawPrice === "" || rawPrice === undefined) return null;
  const price = Number(rawPrice);
  if (!Number.isFinite(price) || price < 0 || price > 1_000_000) {
    throw createHttpError(errorMessage, 400);
  }
  return Math.round(price * 100) / 100;
};

const parseNullableDate = (rawDate, errorMessage) => {
  if (rawDate === null || rawDate === "") return null;
  const date = new Date(rawDate);
  if (Number.isNaN(date.getTime())) {
    throw createHttpError(errorMessage, 400);
  }
  return date;
};

const parseDepositPercent = (rawValue) => {
  const value = Number(rawValue ?? 50);
  if (!Number.isFinite(value) || value < 10 || value > 90) {
    throw createHttpError("Dviejų mokėjimų avanso procentas turi būti nuo 10 iki 90.", 400);
  }
  return Math.round(value);
};

const parseExpiryDays = (rawValue) => {
  const value = Number(rawValue ?? 14);
  if (!Number.isFinite(value) || value < 1 || value > 60) {
    throw createHttpError("Pasiūlymo galiojimas turi būti nuo 1 iki 60 dienų.", 400);
  }
  return Math.round(value);
};

const buildRequestNumber = () => {
  const year = new Date().getFullYear();
  const token = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `WEB-${year}-${token}`;
};

const getInitialNextActionAt = (planId, now = Date.now()) => {
  const hours = INITIAL_FOLLOW_UP_HOURS[planId] || INITIAL_FOLLOW_UP_HOURS.start;
  return new Date(now + hours * 60 * 60 * 1000);
};

const buildProposalToken = () => crypto.randomBytes(32).toString("hex");
const hashProposalToken = (token) => crypto.createHash("sha256").update(token).digest("hex");
const getWebPublicUrl = () =>
  (process.env.WEB_SERVICES_PUBLIC_URL?.trim() || "https://web.stilloak-studio.com").replace(/\/+$/, "");

const calculateDeposit = (price, percent) => Math.round(Number(price) * Number(percent) * 100) / 10000;

const parseHandoverItem = (value) => {
  const raw = cleanString(value, 1000);
  const separator = raw.indexOf("|");
  const label = cleanString(separator >= 0 ? raw.slice(0, separator) : raw, 200);
  const candidateUrl = cleanString(separator >= 0 ? raw.slice(separator + 1) : "", 500);
  return {
    label: label || "Projekto failas",
    url: /^https:\/\//i.test(candidateUrl) ? candidateUrl : "",
  };
};

const serializePublicProposal = (request) => ({
  requestNumber: request.requestNumber,
  customer: {
    name: request.name,
    company: request.company || "",
    billingName: request.billingName || "",
    companyCode: request.companyCode || "",
    vatCode: request.vatCode || "",
    billingAddress: request.billingAddress || "",
  },
  package: {
    id: request.packageId,
    name: request.packageName,
  },
  paymentPlan: request.paymentPlan || "split",
  paymentOptions: {
    default: "full",
    splitPercent: request.splitPaymentPercent ?? (request.paymentPlan === "split" ? request.depositPercent : 50),
  },
  proposal: {
    price: request.proposalPrice,
    summary: request.proposalSummary,
    scope: request.proposalScope,
    terms: request.proposalTerms,
    status: request.proposalStatus,
    sentAt: request.proposalSentAt,
    viewedAt: request.proposalViewedAt,
    acceptedAt: request.proposalAcceptedAt,
    acceptedName: request.proposalAcceptedName,
    expiresAt: request.proposalExpiresAt,
    termsVersion: request.proposalTermsVersion,
  },
  deposit: {
    percent: request.depositPercent,
    amount: request.depositAmount,
    status: request.depositStatus,
    paidAt: request.depositPaidAt,
    paymentMethod: request.depositPaymentMethod || "",
    invoice: request.depositStatus === "paid" ? {
      number: request.depositInvoiceNumber || request.depositTestInvoiceNumber || "",
      status: request.depositInvoiceNumber ? request.depositInvoiceStatus : request.depositTestInvoiceStatus,
      sentAt: request.depositInvoiceNumber ? request.depositInvoiceSentAt : request.depositTestInvoiceSentAt,
      official: Boolean(request.depositInvoiceNumber),
      downloadPath: "invoices/deposit",
    } : null,
  },
  finalPayment: {
    amount: request.finalPaymentAmount,
    status: request.finalPaymentStatus,
    requestedAt: request.finalPaymentRequestedAt,
    paidAt: request.finalPaymentPaidAt,
    paymentMethod: request.finalPaymentMethod || "",
    invoice: request.finalPaymentStatus === "paid" ? {
      number: request.finalInvoiceNumber || request.finalTestInvoiceNumber || "",
      status: request.finalInvoiceNumber ? request.finalInvoiceStatus : request.finalTestInvoiceStatus,
      sentAt: request.finalInvoiceNumber ? request.finalInvoiceSentAt : request.finalTestInvoiceSentAt,
      official: Boolean(request.finalInvoiceNumber),
      downloadPath: "invoices/final",
    } : null,
  },
  paymentsFullyPaid: request.paymentPlan === "full"
    ? request.depositStatus === "paid"
    : request.finalPaymentStatus === "paid",
  project: {
    stage: request.projectStage,
    dueDate: request.dueDate,
    liveUrl: request.projectLiveUrl || "",
    warrantyEndsAt: request.warrantyEndsAt,
    carePlan: request.carePlan || "",
    revisions: {
      limit: request.revisionLimit ?? 2,
      used: (request.revisionRounds || []).length,
      rounds: (request.revisionRounds || []).map((round) => ({
        number: round.number,
        startedAt: round.startedAt,
        note: round.note || "",
      })),
    },
    files: (request.handoverItems || []).map(parseHandoverItem).filter((item) => item.label),
    tasks: (request.projectTasks || []).map((task) => ({
      id: task._id?.toString() || "",
      title: task.title,
      status: task.status,
      plannedDate: task.plannedDate,
      reviewUrl: task.reviewUrl || "",
      completedAt: task.completedAt,
      clientDecision: task.clientDecision || "none",
      clientDecisionAt: task.clientDecisionAt,
      clientComments: (task.clientComments || []).map((comment) => ({
        message: comment.message,
        createdAt: comment.createdAt,
      })),
    })),
  },
  contact: {
    email: "labas@stilloak-studio.com",
    phone: process.env.WEB_SERVICES_CONTACT_PHONE?.trim() || "+370 638 43445",
  },
});

const serializeAdminRequest = (request) => {
  const response = request.toObject();
  delete response.proposalTokenEncrypted;
  return response;
};

const findProposalByToken = async (rawToken) => {
  const token = cleanString(rawToken, 80);
  if (!PROPOSAL_TOKEN_PATTERN.test(token)) {
    throw createHttpError("Pasiūlymo nuoroda negalioja.", 404);
  }

  const request = await WebServiceRequest.findOne({ proposalTokenHash: hashProposalToken(token) });
  if (!request) {
    throw createHttpError("Pasiūlymas nerastas arba nuoroda nebegalioja.", 404);
  }

  if (
    request.proposalExpiresAt &&
    request.proposalExpiresAt.getTime() < Date.now() &&
    !["accepted", "declined"].includes(request.proposalStatus)
  ) {
    request.proposalStatus = "expired";
    await request.save();
  }

  return { request, token };
};

const validatePublicPayload = (body = {}) => {
  const name = cleanString(body.name, 120);
  const email = cleanString(body.email, 254).toLowerCase();
  const phone = cleanString(body.phone, 60);
  const company = cleanString(body.company, 160);
  const packageId = cleanString(body.packageId || body.service, 40).toLowerCase();
  const budget = cleanString(body.budget, 80);
  const message = cleanString(body.message, 5000);
  const website = cleanString(body.website, 200);
  const attribution = cleanAttribution(body.attribution);
  const inquiryService = INQUIRY_SERVICES.includes(body.inquiryService) ? body.inquiryService : undefined;
  const inquiryLanguage = body.inquiryLanguage === "en" ? "en" : "lt";
  const rawSubmissionId = cleanString(body.submissionId, 100).toLowerCase();
  const submissionId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(rawSubmissionId)
    ? rawSubmissionId
    : undefined;
  const plan = getWebServicePlan(packageId);

  if (website) {
    throw createHttpError("Nepavyko pateikti užklausos.", 400);
  }

  if (name.length < 2) {
    throw createHttpError("Įrašykite vardą.", 400);
  }

  if (!EMAIL_PATTERN.test(email)) {
    throw createHttpError("Įrašykite teisingą el. pašto adresą.", 400);
  }

  if (!plan) {
    throw createHttpError("Pasirinkite svetainės kūrimo paketą.", 400);
  }

  if (message.length < 20) {
    throw createHttpError("Trumpai aprašykite projektą bent keliais sakiniais.", 400);
  }

  return { name, email, phone, company, budget, message, plan, attribution, inquiryService, inquiryLanguage, submissionId };
};

const sendPublicReceipt = (res, request) => res.status(201).json({
  message: "Užklausa gauta. Susisieksime dėl kitų projekto žingsnių.",
  requestNumber: request.requestNumber,
  status: request.status,
  package: {
    id: request.packageId,
    name: request.packageName,
    basePrice: request.basePrice,
  },
});

const createWebServiceRequest = async (req, res) => {
  const { name, email, phone, company, budget, message, plan, attribution, inquiryService, inquiryLanguage, submissionId } =
    validatePublicPayload(req.body);

  let request;
  try {
    request = await WebServiceRequest.create({
      requestNumber: buildRequestNumber(),
      name,
      email,
      phone,
      company,
      packageId: plan.id,
      packageName: plan.name,
      basePrice: plan.basePrice,
      budget: plan.id === "custom" ? budget : "",
      message,
      source: "stilloak-web-services",
      attribution,
      inquiryService,
      inquiryLanguage,
      ...(submissionId ? { submissionId } : {}),
      initialReply: { state: "pending" },
      nextAction: "Susisiekti su klientu",
      nextActionAt: getInitialNextActionAt(plan.id),
    });
  } catch (error) {
    if (error?.code !== 11000 || !submissionId || !error.keyPattern?.submissionId) throw error;
    const existing = await WebServiceRequest.findOne({ submissionId, email });
    if (!existing) throw createHttpError("Nepavyko pateikti užklausos.", 409);
    return sendPublicReceipt(res, existing);
  }

  sendPublicReceipt(res, request);
  sendWebServiceRequestEmails(request, WebServiceRequest).catch(() => {
    console.error("[web-orders] Nepavyko apdoroti pirminio atsakymo.", request.requestNumber);
  });
};

const getAdminWebServiceRequests = async (req, res) => {
  const status = cleanString(req.query?.status, 40).toLowerCase();
  const filter = status && STATUS_OPTIONS.includes(status) ? { status } : {};

  const requests = await WebServiceRequest.find(filter).sort({ createdAt: -1 }).limit(500);
  res.json(requests);
};

const updateAdminWebServiceRequest = async (req, res) => {
  const request = await WebServiceRequest.findById(req.params.id).select("+proposalTokenEncrypted");

  if (!request) {
    throw createHttpError("Web užsakymas nerastas.", 404);
  }

  const projectTasksBeforeUpdate = (request.projectTasks || []).map((task) => ({
    id: task._id.toString(),
    title: task.title,
    status: task.status,
    plannedDate: task.plannedDate?.toISOString() || "",
    reviewUrl: task.reviewUrl || "",
  }));

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "status")) {
    const status = cleanString(req.body.status, 40).toLowerCase();
    if (!STATUS_OPTIONS.includes(status)) {
      throw createHttpError("Netinkamas užsakymo statusas.", 400);
    }
    request.status = status;
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "projectStage")) {
    const projectStage = cleanString(req.body.projectStage, 40).toLowerCase();
    if (!PROJECT_STAGE_OPTIONS.includes(projectStage)) {
      throw createHttpError("Netinkamas projekto etapas.", 400);
    }
    request.projectStage = projectStage;
    if (projectStage === "completed") request.status = "completed";
    else if (request.status === "completed") request.status = "in_progress";
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "proposalPrice")) {
    request.proposalPrice = parseNullablePrice(req.body.proposalPrice, "Netinkama pasiūlymo kaina.");
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "finalPrice")) {
    request.finalPrice = parseNullablePrice(req.body.finalPrice, "Netinkama galutinė projekto kaina.");
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "nextAction")) {
    request.nextAction = cleanString(req.body.nextAction, 500);
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "nextActionAt")) {
    request.nextActionAt = parseNullableDate(req.body.nextActionAt, "Netinkama kito veiksmo data.");
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "dueDate")) {
    request.dueDate = parseNullableDate(req.body.dueDate, "Netinkamas projekto terminas.");
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "internalNotes")) {
    request.internalNotes = cleanString(req.body.internalNotes, 5000);
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "projectLiveUrl")) {
    const projectLiveUrl = cleanString(req.body.projectLiveUrl, 500);
    if (projectLiveUrl && !/^https?:\/\//i.test(projectLiveUrl)) {
      throw createHttpError("Svetainės adresas turi prasidėti http:// arba https://.", 400);
    }
    request.projectLiveUrl = projectLiveUrl;
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "warrantyEndsAt")) {
    request.warrantyEndsAt = parseNullableDate(req.body.warrantyEndsAt, "Netinkama garantijos pabaigos data.");
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "carePlan")) {
    request.carePlan = cleanString(req.body.carePlan, 500);
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "revisionLimit")) {
    const revisionLimit = Number(req.body.revisionLimit);
    if (!Number.isInteger(revisionLimit) || revisionLimit < 0 || revisionLimit > 10) {
      throw createHttpError("Korekcijų etapų limitas turi būti sveikasis skaičius nuo 0 iki 10.", 400);
    }
    request.revisionLimit = revisionLimit;
  }

  if (req.body?.startRevisionRound === true) {
    if (request.proposalStatus !== "accepted") {
      throw createHttpError("Korekcijų etapą galima registruoti tik patvirtintam projektui.", 409);
    }
    const nextNumber = (request.revisionRounds || []).length + 1;
    request.revisionRounds.push({
      number: nextNumber,
      startedAt: new Date(),
      actorName: adminActor(req).actorName,
      note: cleanString(req.body.revisionRoundNote, 500),
    });
    request.contactHistory.push({
      type: "note",
      note: `Užregistruotas ${nextNumber}-as korekcijų etapas${nextNumber > request.revisionLimit ? " (papildomas, virš įskaičiuoto limito)" : ""}.`,
      happenedAt: new Date(),
      ...adminActor(req),
    });
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "handoverItems")) {
    if (!Array.isArray(req.body.handoverItems) || req.body.handoverItems.length > 20) {
      throw createHttpError("Perduodamų elementų sąrašas netinkamas.", 400);
    }
    request.handoverItems = req.body.handoverItems.map((item) => cleanString(item, 200)).filter(Boolean);
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "projectTasks")) {
    if (!Array.isArray(req.body.projectTasks) || req.body.projectTasks.length > 30) {
      throw createHttpError("Projekto darbų sąrašas netinkamas.", 400);
    }
    const existingTasks = new Map((request.projectTasks || []).map((task) => [task._id.toString(), task]));
    request.projectTasks = req.body.projectTasks.map((task) => {
      const title = cleanString(task?.title, 200);
      const status = cleanString(task?.status, 40).toLowerCase() || "pending";
      const plannedDate = parseNullableDate(task?.plannedDate || null, "Netinkama projekto darbo data.");
      const reviewUrl = cleanString(task?.reviewUrl, 500);
      if (!title) throw createHttpError("Kiekvienas projekto darbas turi turėti pavadinimą.", 400);
      if (!PROJECT_TASK_STATUS_OPTIONS.includes(status)) {
        throw createHttpError("Netinkama projekto darbo būsena.", 400);
      }
      if (reviewUrl && !/^https:\/\//i.test(reviewUrl)) {
        throw createHttpError("Darbo peržiūros nuoroda turi prasidėti https://.", 400);
      }
      const existing = existingTasks.get(cleanString(task?.id, 100));
      return {
        ...(existing ? existing.toObject() : {}),
        title,
        status,
        plannedDate,
        reviewUrl,
        completedAt: status === "completed" ? (existing?.completedAt || new Date()) : null,
      };
    });
  }

  if (req.body?.contactEntry) {
    const type = cleanString(req.body.contactEntry.type, 40).toLowerCase() || "note";
    const note = cleanString(req.body.contactEntry.note, 2000);
    const happenedAt = parseNullableDate(
      req.body.contactEntry.happenedAt,
      "Netinkama kontakto data."
    ) || new Date();

    if (!CONTACT_TYPE_OPTIONS.includes(type)) {
      throw createHttpError("Netinkamas kontakto tipas.", 400);
    }
    if (!note) {
      throw createHttpError("Įrašykite kontakto pastabą.", 400);
    }

    request.contactHistory.push({ type, note, happenedAt, ...adminActor(req) });
  }

  await request.save();

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "projectTasks") && request.proposalStatus === "accepted") {
    const previous = new Map(projectTasksBeforeUpdate.map((task) => [task.id, task]));
    const changedTasks = request.projectTasks.filter((task) => {
      const old = previous.get(task._id.toString());
      return !old || old.title !== task.title || old.status !== task.status || old.plannedDate !== (task.plannedDate?.toISOString() || "") || old.reviewUrl !== (task.reviewUrl || "");
    });
    if (changedTasks.length) {
      const rawToken = decryptProjectToken(request.proposalTokenEncrypted);
      const projectUrl = rawToken ? `${getWebPublicUrl()}/pasiulymas/${rawToken}` : "";
      try {
        const delivery = await sendWebServiceProjectUpdateEmail({ request, changedTasks, projectUrl });
        if (delivery.sent) {
          request.contactHistory.push({ type: "email", note: `Klientui išsiųstas vienas ${changedTasks.length} darbų atnaujinimo laiškas.`, happenedAt: new Date(), ...adminActor(req) });
          await request.save();
        }
      } catch (error) {
        console.error(`[web-project-update] ${request.requestNumber} laiško klaida: ${error.message}`);
      }
    }
  }

  res.json(serializeAdminRequest(request));
};

const sendAdminWebServiceProposal = async (req, res) => {
  const request = await WebServiceRequest.findById(req.params.id);
  if (!request) throw createHttpError("Web užsakymas nerastas.", 404);
  if (request.depositStatus === "paid") {
    throw createHttpError("Pirmas mokėjimas jau gautas. Naujo pasiūlymo siųsti nebegalima.", 409);
  }

  const fallbackPrice = request.proposalPrice ?? request.finalPrice ?? request.basePrice;
  const proposalPrice = parseNullablePrice(
    Object.prototype.hasOwnProperty.call(req.body || {}, "proposalPrice")
      ? req.body.proposalPrice
      : fallbackPrice,
    "Netinkama pasiūlymo kaina."
  );
  const summary = cleanString(req.body?.proposalSummary, 3000);
  const scope = cleanString(req.body?.proposalScope, 5000);
  const terms = cleanString(req.body?.proposalTerms, 5000) || DEFAULT_PROPOSAL_TERMS;
  const depositPercent = parseDepositPercent(req.body?.depositPercent);
  const expiryDays = parseExpiryDays(req.body?.expiryDays);

  if (!proposalPrice || proposalPrice <= 0) {
    throw createHttpError("Prieš siunčiant pasiūlymą nustatykite projekto kainą.", 400);
  }
  if (summary.length < 20) {
    throw createHttpError("Pasiūlymo santrauka turi būti bent 20 simbolių.", 400);
  }
  if (scope.length < 20) {
    throw createHttpError("Darbų apimtis turi būti bent 20 simbolių.", 400);
  }

  const token = buildProposalToken();
  const now = new Date();
  const proposalUrl = `${getWebPublicUrl()}/pasiulymas/${token}`;

  request.proposalPrice = proposalPrice;
  request.proposalSummary = summary;
  request.proposalScope = scope;
  request.proposalTerms = terms;
  request.proposalStatus = "sent";
  request.proposalTokenHash = hashProposalToken(token);
  request.proposalTokenEncrypted = encryptProjectToken(token);
  request.proposalSentAt = now;
  request.proposalViewedAt = null;
  request.proposalAcceptedAt = null;
  request.proposalAcceptedName = "";
  request.proposalAcceptedIp = "";
  request.contractTestNumber = "";
  request.contractTestStatus = "not_created";
  request.contractTestSentAt = null;
  request.proposalExpiresAt = new Date(now.getTime() + expiryDays * 24 * 60 * 60 * 1000);
  request.paymentPlan = "full";
  request.splitPaymentPercent = depositPercent;
  request.depositPercent = 100;
  request.depositAmount = proposalPrice;
  request.depositStatus = "not_requested";
  request.stripeDepositCheckoutSessionId = "";
  request.stripeDepositPaymentIntentId = "";
  request.depositPaidAt = null;
  request.depositReminderSentAt = null;
  request.depositReminderCount = 0;
  request.status = "proposal_sent";
  request.nextAction = "Laukti kliento pasiūlymo patvirtinimo";
  request.nextActionAt = new Date(now.getTime() + Math.min(3, expiryDays) * 24 * 60 * 60 * 1000);
  request.contactHistory.push({
    type: "proposal",
    note: `Išsiųstas ${proposalPrice} € pasiūlymas; pagrindinis pasirinkimas – pilnas apmokėjimas, alternatyva – ${request.splitPaymentPercent}% avansas ir likutis.`,
    happenedAt: now,
    ...adminActor(req),
  });

  await request.save();

  let emailResult;
  try {
    emailResult = await sendWebServiceProposalEmail({ request, proposalUrl });
  } catch (error) {
    console.error(`[web-proposal] ${request.requestNumber} pasiūlymo laiško klaida: ${error.message}`);
    emailResult = { sent: false, error: error.message };
  }

  res.status(201).json({ request: serializeAdminRequest(request), proposalUrl, email: emailResult });
};

const getPublicWebServiceProposal = async (req, res) => {
  const { request } = await findProposalByToken(req.params.token);

  if (request.proposalStatus === "sent") {
    request.proposalStatus = "viewed";
    request.proposalViewedAt = request.proposalViewedAt || new Date();
    await request.save();
  }

  res.json(serializePublicProposal(request));
};

const submitPublicWebServiceTaskFeedback = async (req, res) => {
  const { request } = await findProposalByToken(req.params.token);
  if (request.proposalStatus !== "accepted") {
    throw createHttpError("Projekto pastabas galima teikti tik patvirtinus pasiūlymą.", 409);
  }

  const task = request.projectTasks.id(cleanString(req.params.taskId, 100));
  if (!task) throw createHttpError("Projekto darbas nerastas.", 404);

  const action = cleanString(req.body?.action, 40).toLowerCase();
  const message = cleanString(req.body?.message, 1000);
  if (!["comment", "approved", "changes_requested"].includes(action)) {
    throw createHttpError("Netinkamas projekto darbo veiksmas.", 400);
  }
  if ((action === "comment" || action === "changes_requested") && message.length < 2) {
    throw createHttpError("Įrašykite pastabą.", 400);
  }
  if (message && task.clientComments.length >= 20) {
    throw createHttpError("Pasiektas šio darbo pastabų limitas.", 409);
  }

  const now = new Date();
  if (message) task.clientComments.push({ message, createdAt: now });
  if (action === "approved") {
    task.clientDecision = "approved";
    task.clientDecisionAt = now;
  } else if (action === "changes_requested") {
    task.clientDecision = "changes_requested";
    task.clientDecisionAt = now;
  }
  request.contactHistory.push({
    type: "note",
    note: action === "approved" ? `Klientas patvirtino darbą „${task.title}“.` : action === "changes_requested" ? `Klientas paprašė pataisymų darbui „${task.title}“: ${message}` : `Klientas parašė pastabą darbui „${task.title}“: ${message}`,
    happenedAt: now,
    actorName: request.name,
    actorEmail: request.email,
  });
  await request.save();

  try {
    const delivery = await sendWebServiceProjectFeedbackEmail({ request, task, action, message });
    if (delivery.sent) {
      request.contactHistory.push({
        type: "email",
        note: `Administratoriui išsiųstas pranešimas apie kliento veiksmą darbui „${task.title}“.`,
        happenedAt: new Date(),
        actorName: "Sistema",
        actorEmail: "",
      });
      await request.save();
    }
  } catch (error) {
    console.error(`[web-project-feedback] ${request.requestNumber} laiško klaida: ${error.message}`);
  }

  res.json(serializePublicProposal(request));
};

const getPublicWebServiceInvoicePdf = async (req, res) => {
  const { request } = await findProposalByToken(req.params.token);
  const paymentType = req.params.paymentType === "final" ? "final" : req.params.paymentType === "deposit" ? "deposit" : "";
  if (!paymentType) throw createHttpError("Sąskaita nerasta.", 404);

  const isFinal = paymentType === "final";
  const isPaid = isFinal ? request.finalPaymentStatus === "paid" : request.depositStatus === "paid";
  if (!isPaid) throw createHttpError("Sąskaita bus pasiekiama tik gavus mokėjimą.", 409);

  const officialInvoiceNumber = isFinal ? request.finalInvoiceNumber : request.depositInvoiceNumber;
  const testInvoiceNumber = isFinal ? request.finalTestInvoiceNumber : request.depositTestInvoiceNumber;
  const invoiceNumber = officialInvoiceNumber || testInvoiceNumber;
  const safeFileName = `${invoiceNumber || `TEST-${request.requestNumber}-${paymentType}`}.pdf`.replace(/[^\w.-]/g, "_");
  const issuedAt = isFinal ? request.finalInvoiceIssuedAt : request.depositInvoiceIssuedAt;
  const pdf = officialInvoiceNumber
    ? createWebServiceOfficialInvoicePdfBuffer({ request, paymentType, invoiceNumber: officialInvoiceNumber, issuedAt })
    : createWebServiceTestInvoicePdfBuffer({ request, paymentType });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${safeFileName}"`);
  res.setHeader("Cache-Control", "private, no-store");
  res.send(pdf);
};

const acceptPublicWebServiceProposal = async (req, res) => {
  const { request } = await findProposalByToken(req.params.token);

  if (request.proposalStatus === "expired") {
    throw createHttpError("Pasiūlymo galiojimo laikas baigėsi.", 410);
  }
  if (request.proposalStatus === "declined") {
    throw createHttpError("Šis pasiūlymas buvo atmestas.", 409);
  }

  const billingName = cleanString(req.body?.billingName, 200);
  const billingAddress = cleanString(req.body?.billingAddress, 300);
  const hasBillingDetails = billingName.length >= 2 && billingAddress.length >= 5;
  const saveBillingDetails = () => {
    if (!hasBillingDetails) {
      throw createHttpError("Įrašykite sąskaitos gavėją ir adresą.", 400);
    }
    request.billingName = billingName;
    request.companyCode = cleanString(req.body?.companyCode, 50);
    request.vatCode = cleanString(req.body?.vatCode, 50);
    request.billingAddress = billingAddress;
  };

  if (req.body?.step === "billing") {
    if (request.proposalStatus !== "accepted") {
      throw createHttpError("Pirmiausia patvirtinkite pasiūlymą.", 409);
    }
    if (request.billingName && request.billingAddress) {
      return res.json(serializePublicProposal(request));
    }
    saveBillingDetails();
  } else if (request.proposalStatus !== "accepted") {
    const acceptedName = cleanString(req.body?.acceptedName, 160);
    const paymentPlan = cleanString(req.body?.paymentPlan, 20) || "full";
    if (acceptedName.length < 2 || req.body?.acceptedTerms !== true) {
      throw createHttpError("Patvirtinkite vardą ir sutikimą su pasiūlymo sąlygomis.", 400);
    }
    if (!PAYMENT_PLAN_OPTIONS.includes(paymentPlan)) {
      throw createHttpError("Pasirinkite pilną mokėjimą arba mokėjimą dviem dalimis.", 400);
    }

    const now = new Date();
    request.proposalStatus = "accepted";
    request.proposalAcceptedAt = now;
    request.proposalAcceptedName = acceptedName;
    request.proposalAcceptedIp = cleanString(req.ip, 100);
    if (hasBillingDetails) saveBillingDetails();
    request.paymentPlan = paymentPlan;
    request.depositPercent = paymentPlan === "full" ? 100 : request.splitPaymentPercent;
    request.depositAmount = calculateDeposit(request.proposalPrice, request.depositPercent);
    request.status = "accepted";
    request.projectStage = "awaiting_deposit";
    request.nextAction = paymentPlan === "full" ? "Laukti pilno projekto apmokėjimo" : "Laukti projekto avanso apmokėjimo";
    request.nextActionAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    request.contactHistory.push({
      type: "proposal",
      note: `Klientas ${acceptedName} patvirtino pasiūlymą ir pasirinko ${paymentPlan === "full" ? "pilną apmokėjimą" : "mokėjimą dviem dalimis"}.`,
      happenedAt: now,
    });
  } else {
    return res.json(serializePublicProposal(request));
  }

  await request.save();
  if (hasBillingDetails) {
    try {
      await deliverWebServiceTestContract(request);
    } catch (error) {
      console.error(`[web-contract] ${request.requestNumber} testinės sutarties laiško klaida: ${error.message}`);
    }
  }

  res.json(serializePublicProposal(request));
};

const createPublicWebServiceDepositSession = async (req, res) => {
  const { request, token } = await findProposalByToken(req.params.token);

  if (request.proposalStatus !== "accepted") {
    throw createHttpError("Pirmiausia patvirtinkite pasiūlymą.", 409);
  }
  if (request.depositStatus === "paid") {
    return res.json({ alreadyPaid: true, proposal: serializePublicProposal(request) });
  }
  if (!request.billingName || !request.billingAddress) {
    throw createHttpError("Prieš apmokėdami užpildykite sąskaitos duomenis.", 400);
  }
  if (!request.depositAmount || request.depositAmount <= 0) {
    throw createHttpError("Mokėjimo suma nenustatyta.", 409);
  }

  const stripe = getWebServiceStripeClient();
  const publicUrl = getWebPublicUrl();
  const session = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      customer_email: request.email,
      success_url: `${publicUrl}/pasiulymas/${token}?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${publicUrl}/pasiulymas/${token}?payment=cancel`,
      metadata: {
        checkoutType: "web_service_deposit",
        requestId: request._id.toString(),
        requestNumber: request.requestNumber,
      },
      payment_intent_data: {
        metadata: {
          checkoutType: "web_service_deposit",
          requestId: request._id.toString(),
          requestNumber: request.requestNumber,
        },
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: Math.round(request.depositAmount * 100),
            product_data: {
              name: request.paymentPlan === "full" ? `Stilloak Web projektas — ${request.requestNumber}` : `Stilloak Web projekto avansas — ${request.requestNumber}`,
              description: request.paymentPlan === "full" ? `Pilnas apmokėjimas už ${request.packageName}` : `${request.depositPercent}% avansas už ${request.packageName}`,
            },
          },
        },
      ],
    },
    {
      idempotencyKey: buildIdempotencyKey(
        "web-service-deposit",
        [request._id, request.proposalAcceptedAt?.toISOString(), request.depositAmount],
        req.headers["idempotency-key"]
      ),
    }
  );

  request.depositStatus = "pending";
  request.stripeDepositCheckoutSessionId = session.id;
  await request.save();

  res.status(201).json({ url: session.url, sessionId: session.id });
};

const confirmPublicWebServiceDeposit = async (req, res) => {
  const { request } = await findProposalByToken(req.params.token);
  const sessionId = cleanString(req.body?.sessionId, 255);

  if (!sessionId || sessionId !== request.stripeDepositCheckoutSessionId) {
    throw createHttpError("Stripe apmokėjimo sesija neatitinka šio pasiūlymo.", 400);
  }

  const stripe = getWebServiceStripeClient();
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (
    session.metadata?.checkoutType !== "web_service_deposit" ||
    session.metadata?.requestId !== request._id.toString() ||
    session.metadata?.requestNumber !== request.requestNumber
  ) {
    throw createHttpError("Stripe sesijos duomenys neatitinka pasiūlymo.", 400);
  }

  await syncWebServiceDepositFromSession(session);
  const current = await WebServiceRequest.findById(request._id);
  res.json(serializePublicProposal(current));
};

const syncAdminWebServiceDeposit = async (req, res) => {
  const request = await WebServiceRequest.findById(req.params.id);
  if (!request) throw createHttpError("Web užsakymas nerastas.", 404);
  if (!request.stripeDepositCheckoutSessionId) {
    throw createHttpError("Šiam pasiūlymui Stripe pirmo mokėjimo sesija dar nesukurta.", 409);
  }

  const stripe = getWebServiceStripeClient();
  const session = await stripe.checkout.sessions.retrieve(request.stripeDepositCheckoutSessionId);
  await syncWebServiceDepositFromSession(session, { expired: session.status === "expired" });
  res.json(await WebServiceRequest.findById(request._id));
};

const requestAdminWebServiceFinalPayment = async (req, res) => {
  const request = await WebServiceRequest.findById(req.params.id);
  if (!request) throw createHttpError("Web užsakymas nerastas.", 404);
  if (request.proposalStatus !== "accepted" || request.depositStatus !== "paid") {
    throw createHttpError("Likusios sumos galima prašyti tik po patvirtinto pasiūlymo ir gauto avanso.", 409);
  }
  if (request.paymentPlan === "full") throw createHttpError("Klientas pasirinko pilną mokėjimą; likučio nėra.", 409);
  if (request.finalPaymentStatus === "paid") throw createHttpError("Projektas jau apmokėtas pilnai.", 409);

  const amount = Math.round((Number(request.proposalPrice || 0) - Number(request.depositAmount || 0)) * 100) / 100;
  if (amount <= 0) throw createHttpError("Likusios mokėti sumos nėra.", 409);

  const token = buildProposalToken();
  const now = new Date();
  const proposalUrl = `${getWebPublicUrl()}/pasiulymas/${token}`;
  request.proposalTokenHash = hashProposalToken(token);
  request.proposalTokenEncrypted = encryptProjectToken(token);
  request.finalPaymentAmount = amount;
  request.finalPaymentStatus = "requested";
  request.projectStage = "awaiting_final_payment";
  request.finalPaymentRequestedAt = now;
  request.finalPaymentReminderSentAt = null;
  request.finalPaymentReminderCount = 0;
  request.finalPaymentPaidAt = null;
  request.stripeFinalCheckoutSessionId = "";
  request.stripeFinalPaymentIntentId = "";
  request.finalTestInvoiceNumber = "";
  request.finalTestInvoiceStatus = "not_created";
  request.finalTestInvoiceSentAt = null;
  request.nextAction = "Laukti likusios projekto sumos apmokėjimo";
  request.nextActionAt = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
  request.contactHistory.push({ type: "email", note: `Paprašyta apmokėti likusią ${amount} € projekto sumą.`, happenedAt: now, ...adminActor(req) });
  await request.save();

  let emailResult;
  try {
    emailResult = await sendWebServiceFinalPaymentEmail({ request, proposalUrl });
  } catch (error) {
    console.error(`[web-final-payment] ${request.requestNumber} laiško klaida: ${error.message}`);
    emailResult = { sent: false, error: error.message };
  }
  res.status(201).json({ request: serializeAdminRequest(request), proposalUrl, email: emailResult });
};

const createPublicWebServiceFinalPaymentSession = async (req, res) => {
  const { request, token } = await findProposalByToken(req.params.token);
  if (!request.finalPaymentRequestedAt || !["requested", "pending", "paid"].includes(request.finalPaymentStatus)) {
    throw createHttpError("Galutinis mokėjimas dar neparuoštas.", 409);
  }
  if (request.finalPaymentStatus === "paid") return res.json({ alreadyPaid: true, proposal: serializePublicProposal(request) });
  const stripe = getWebServiceStripeClient();
  const publicUrl = getWebPublicUrl();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: request.email,
    success_url: `${publicUrl}/pasiulymas/${token}?payment=final-success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${publicUrl}/pasiulymas/${token}?payment=final-cancel`,
    metadata: { checkoutType: "web_service_final_payment", requestId: request._id.toString(), requestNumber: request.requestNumber },
    payment_intent_data: { metadata: { checkoutType: "web_service_final_payment", requestId: request._id.toString(), requestNumber: request.requestNumber } },
    line_items: [{ quantity: 1, price_data: { currency: "eur", unit_amount: Math.round(request.finalPaymentAmount * 100), product_data: { name: `Stilloak Web projekto likutis — ${request.requestNumber}`, description: `Galutinis atsiskaitymas už ${request.packageName}` } } }],
  }, { idempotencyKey: buildIdempotencyKey("web-service-final-payment", [request._id, request.finalPaymentRequestedAt?.toISOString(), request.finalPaymentAmount], req.headers["idempotency-key"]) });
  request.finalPaymentStatus = "pending";
  request.stripeFinalCheckoutSessionId = session.id;
  await request.save();
  res.status(201).json({ url: session.url, sessionId: session.id });
};

const confirmPublicWebServiceFinalPayment = async (req, res) => {
  const { request } = await findProposalByToken(req.params.token);
  const sessionId = cleanString(req.body?.sessionId, 255);
  if (!sessionId || sessionId !== request.stripeFinalCheckoutSessionId) throw createHttpError("Stripe apmokėjimo sesija neatitinka šio projekto.", 400);
  const session = await getWebServiceStripeClient().checkout.sessions.retrieve(sessionId);
  if (session.metadata?.checkoutType !== "web_service_final_payment" || session.metadata?.requestId !== request._id.toString() || session.metadata?.requestNumber !== request.requestNumber) {
    throw createHttpError("Stripe sesijos duomenys neatitinka projekto.", 400);
  }
  await syncWebServiceFinalPaymentFromSession(session);
  res.json(serializePublicProposal(await WebServiceRequest.findById(request._id)));
};

module.exports = {
  acceptPublicWebServiceProposal,
  confirmPublicWebServiceDeposit,
  createPublicWebServiceDepositSession,
  createWebServiceRequest,
  getAdminWebServiceRequests,
  getPublicWebServiceProposal,
  submitPublicWebServiceTaskFeedback,
  getPublicWebServiceInvoicePdf,
  sendAdminWebServiceProposal,
  syncAdminWebServiceDeposit,
  updateAdminWebServiceRequest,
  requestAdminWebServiceFinalPayment,
  createPublicWebServiceFinalPaymentSession,
  confirmPublicWebServiceFinalPayment,
};
