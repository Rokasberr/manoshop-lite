const mongoose = require("mongoose");

const { WEB_SERVICE_PLAN_IDS } = require("../config/webServicePlans");
const { INQUIRY_SERVICES } = require("../services/webServiceInquiryReply");

const STATUS_OPTIONS = [
  "new",
  "contacted",
  "qualifying",
  "proposal_sent",
  "accepted",
  "in_progress",
  "completed",
  "lost",
];

const CONTACT_TYPE_OPTIONS = ["note", "email", "call", "meeting", "proposal"];
const PROPOSAL_STATUS_OPTIONS = ["draft", "sent", "viewed", "accepted", "declined", "expired"];
const DEPOSIT_STATUS_OPTIONS = ["not_requested", "pending", "paid", "failed", "refunded"];
const DEPOSIT_PAYMENT_METHOD_OPTIONS = ["", "stripe", "bank_transfer"];
const TEST_INVOICE_STATUS_OPTIONS = ["not_created", "processing", "sent", "failed"];
const FINAL_PAYMENT_STATUS_OPTIONS = ["not_requested", "requested", "pending", "paid", "failed", "refunded"];
const PAYMENT_PLAN_OPTIONS = ["full", "split"];
const PROJECT_STAGE_OPTIONS = ["awaiting_deposit", "in_progress", "client_review", "awaiting_final_payment", "completed"];
const PROJECT_TASK_STATUS_OPTIONS = ["pending", "in_progress", "completed"];
const PROJECT_TASK_DECISION_OPTIONS = ["none", "approved", "changes_requested"];

const initialReplySchema = new mongoose.Schema(
  {
    state: { type: String, enum: ["pending", "preparing", "sending", "accepted", "delivered", "failed"], required: true },
    mode: { type: String, enum: ["standard", "personalized"] },
    startedAt: Date,
    submittedAt: Date,
    deliveryUpdatedAt: Date,
    subject: String,
    text: String,
    messageId: String,
  },
  { _id: false }
);

const attributionSchema = new mongoose.Schema(
  {
    source: { type: String, trim: true, maxlength: 100, default: "direct" },
    medium: { type: String, trim: true, maxlength: 100, default: "none" },
    campaign: { type: String, trim: true, maxlength: 160, default: "" },
    content: { type: String, trim: true, maxlength: 160, default: "" },
    term: { type: String, trim: true, maxlength: 160, default: "" },
    referrer: { type: String, trim: true, maxlength: 500, default: "" },
    landingPage: { type: String, trim: true, maxlength: 500, default: "" },
    gclid: { type: String, trim: true, maxlength: 200, default: "" },
    fbclid: { type: String, trim: true, maxlength: 200, default: "" },
  },
  { _id: false }
);

const contactHistorySchema = new mongoose.Schema(
  {
    type: { type: String, enum: CONTACT_TYPE_OPTIONS, default: "note" },
    note: { type: String, required: true, trim: true, maxlength: 2000 },
    happenedAt: { type: Date, default: Date.now },
    actorName: { type: String, trim: true, maxlength: 160, default: "" },
    actorEmail: { type: String, trim: true, lowercase: true, maxlength: 254, default: "" },
  },
  { timestamps: true }
);

const projectTaskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    status: { type: String, enum: PROJECT_TASK_STATUS_OPTIONS, default: "pending" },
    plannedDate: { type: Date, default: null },
    reviewUrl: { type: String, trim: true, maxlength: 500, default: "" },
    completedAt: { type: Date, default: null },
    clientDecision: { type: String, enum: PROJECT_TASK_DECISION_OPTIONS, default: "none" },
    clientDecisionAt: { type: Date, default: null },
    clientComments: {
      type: [{ message: { type: String, required: true, trim: true, maxlength: 1000 }, createdAt: { type: Date, default: Date.now } }],
      default: [],
    },
  },
  { timestamps: true }
);

const revisionRoundSchema = new mongoose.Schema(
  {
    number: { type: Number, required: true, min: 1, max: 50 },
    startedAt: { type: Date, default: Date.now },
    actorName: { type: String, trim: true, maxlength: 160, default: "" },
    note: { type: String, trim: true, maxlength: 500, default: "" },
  },
  { _id: false }
);

const invoiceSnapshotSchema = new mongoose.Schema(
  {
    seller: {
      legalName: { type: String, required: true, trim: true, maxlength: 160 },
      tradingName: { type: String, trim: true, maxlength: 160, default: "" },
      certificateNumber: { type: String, required: true, trim: true, maxlength: 50 },
      activityCode: { type: String, required: true, trim: true, maxlength: 30 },
      vatCode: { type: String, required: true, trim: true, maxlength: 50 },
      address: { type: String, required: true, trim: true, maxlength: 300 },
      email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
      vatScheme: { type: String, required: true, enum: ["svs"] },
    },
    buyer: {
      name: { type: String, required: true, trim: true, maxlength: 200 },
      companyCode: { type: String, trim: true, maxlength: 50, default: "" },
      vatCode: { type: String, trim: true, maxlength: 50, default: "" },
      address: { type: String, required: true, trim: true, maxlength: 300 },
      email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    },
    description: { type: String, required: true, trim: true, maxlength: 300 },
    amount: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, required: true, enum: ["stripe", "bank_transfer"] },
    requestNumber: { type: String, required: true, trim: true, maxlength: 100 },
  },
  { _id: false }
);

const webServiceRequestSchema = new mongoose.Schema(
  {
    requestNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, trim: true, maxlength: 60, default: "" },
    company: { type: String, trim: true, maxlength: 160, default: "" },
    billingName: { type: String, trim: true, maxlength: 200, default: "" },
    companyCode: { type: String, trim: true, maxlength: 50, default: "" },
    vatCode: { type: String, trim: true, maxlength: 50, default: "" },
    billingAddress: { type: String, trim: true, maxlength: 300, default: "" },
    packageId: { type: String, required: true, enum: WEB_SERVICE_PLAN_IDS, index: true },
    packageName: { type: String, required: true, trim: true, maxlength: 80 },
    basePrice: { type: Number, min: 0, default: null },
    budget: { type: String, trim: true, maxlength: 80, default: "" },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    source: { type: String, trim: true, maxlength: 100, default: "direct" },
    attribution: { type: attributionSchema, default: () => ({}) },
    submissionId: { type: String, trim: true, maxlength: 36 },
    inquiryService: { type: String, enum: INQUIRY_SERVICES },
    inquiryLanguage: { type: String, enum: ["lt", "en"], default: "lt" },
    initialReply: { type: initialReplySchema, default: undefined },
    status: { type: String, enum: STATUS_OPTIONS, default: "new", index: true },
    proposalPrice: { type: Number, min: 0, default: null },
    proposalSummary: { type: String, trim: true, maxlength: 3000, default: "" },
    proposalScope: { type: String, trim: true, maxlength: 5000, default: "" },
    proposalTerms: { type: String, trim: true, maxlength: 5000, default: "" },
    proposalStatus: { type: String, enum: PROPOSAL_STATUS_OPTIONS, default: "draft", index: true },
    proposalTokenHash: { type: String, trim: true, maxlength: 128, default: "", index: true },
    proposalTokenEncrypted: { type: String, trim: true, maxlength: 500, default: "", select: false },
    proposalSentAt: { type: Date, default: null },
    proposalViewedAt: { type: Date, default: null },
    proposalAcceptedAt: { type: Date, default: null },
    proposalExpiresAt: { type: Date, default: null },
    proposalAcceptedName: { type: String, trim: true, maxlength: 160, default: "" },
    proposalAcceptedIp: { type: String, trim: true, maxlength: 100, default: "" },
    proposalTermsVersion: { type: String, trim: true, maxlength: 40, default: "2026-08" },
    contractTestNumber: { type: String, trim: true, maxlength: 100, default: "" },
    contractTestStatus: { type: String, enum: TEST_INVOICE_STATUS_OPTIONS, default: "not_created" },
    contractTestSentAt: { type: Date, default: null },
    paymentPlan: { type: String, enum: PAYMENT_PLAN_OPTIONS, default: "split", index: true },
    splitPaymentPercent: { type: Number, min: 10, max: 90, default: 50 },
    depositPercent: { type: Number, min: 10, max: 100, default: 50 },
    depositAmount: { type: Number, min: 0, default: null },
    depositStatus: { type: String, enum: DEPOSIT_STATUS_OPTIONS, default: "not_requested", index: true },
    depositPaymentMethod: {
      type: String,
      enum: DEPOSIT_PAYMENT_METHOD_OPTIONS,
      default: "",
    },
    stripeDepositCheckoutSessionId: { type: String, trim: true, maxlength: 255, default: "" },
    stripeDepositPaymentIntentId: { type: String, trim: true, maxlength: 255, default: "" },
    depositPaidAt: { type: Date, default: null },
    depositTestInvoiceNumber: { type: String, trim: true, maxlength: 100, default: "" },
    depositTestInvoiceStatus: {
      type: String,
      enum: TEST_INVOICE_STATUS_OPTIONS,
      default: "not_created",
    },
    depositTestInvoiceSentAt: { type: Date, default: null },
    depositInvoiceNumber: { type: String, trim: true, maxlength: 100, default: undefined },
    depositInvoiceStatus: { type: String, enum: TEST_INVOICE_STATUS_OPTIONS, default: "not_created" },
    depositInvoiceIssuedAt: { type: Date, default: null },
    depositInvoiceSentAt: { type: Date, default: null },
    depositInvoiceSnapshot: { type: invoiceSnapshotSchema, default: undefined },
    finalPaymentAmount: { type: Number, min: 0, default: null },
    finalPaymentStatus: { type: String, enum: FINAL_PAYMENT_STATUS_OPTIONS, default: "not_requested", index: true },
    finalPaymentRequestedAt: { type: Date, default: null },
    finalPaymentPaidAt: { type: Date, default: null },
    finalPaymentMethod: { type: String, enum: DEPOSIT_PAYMENT_METHOD_OPTIONS, default: "" },
    stripeFinalCheckoutSessionId: { type: String, trim: true, maxlength: 255, default: "" },
    stripeFinalPaymentIntentId: { type: String, trim: true, maxlength: 255, default: "" },
    finalTestInvoiceNumber: { type: String, trim: true, maxlength: 100, default: "" },
    finalTestInvoiceStatus: { type: String, enum: TEST_INVOICE_STATUS_OPTIONS, default: "not_created" },
    finalTestInvoiceSentAt: { type: Date, default: null },
    finalInvoiceNumber: { type: String, trim: true, maxlength: 100, default: undefined },
    finalInvoiceStatus: { type: String, enum: TEST_INVOICE_STATUS_OPTIONS, default: "not_created" },
    finalInvoiceIssuedAt: { type: Date, default: null },
    finalInvoiceSentAt: { type: Date, default: null },
    finalInvoiceSnapshot: { type: invoiceSnapshotSchema, default: undefined },
    projectStage: { type: String, enum: PROJECT_STAGE_OPTIONS, default: "awaiting_deposit", index: true },
    projectTasks: { type: [projectTaskSchema], default: [] },
    revisionLimit: { type: Number, min: 0, max: 10, default: 2 },
    revisionRounds: { type: [revisionRoundSchema], default: [] },
    depositReminderSentAt: { type: Date, default: null },
    depositReminderCount: { type: Number, min: 0, max: 3, default: 0 },
    finalPaymentReminderSentAt: { type: Date, default: null },
    finalPaymentReminderCount: { type: Number, min: 0, max: 3, default: 0 },
    handoverEmailStatus: { type: String, enum: TEST_INVOICE_STATUS_OPTIONS, default: "not_created" },
    handoverEmailSentAt: { type: Date, default: null },
    projectLiveUrl: { type: String, trim: true, maxlength: 500, default: "" },
    warrantyEndsAt: { type: Date, default: null },
    carePlan: { type: String, trim: true, maxlength: 500, default: "" },
    handoverItems: { type: [String], default: [] },
    finalPrice: { type: Number, min: 0, default: null },
    nextAction: { type: String, trim: true, maxlength: 500, default: "" },
    nextActionAt: { type: Date, default: null, index: true },
    dueDate: { type: Date, default: null },
    contactHistory: { type: [contactHistorySchema], default: [] },
    internalNotes: { type: String, trim: true, maxlength: 5000, default: "" },
  },
  { timestamps: true }
);

webServiceRequestSchema.index({ submissionId: 1 }, { unique: true, sparse: true });
webServiceRequestSchema.index({ "initialReply.state": 1, "initialReply.startedAt": 1, createdAt: 1 });
webServiceRequestSchema.index({ "initialReply.messageId": 1 }, { sparse: true });
webServiceRequestSchema.index({ status: 1, createdAt: -1 });
webServiceRequestSchema.index({ email: 1, createdAt: -1 });
webServiceRequestSchema.index({ source: 1, createdAt: -1 });
webServiceRequestSchema.index({ nextActionAt: 1, status: 1 });
webServiceRequestSchema.index({ proposalStatus: 1, proposalSentAt: -1 });
webServiceRequestSchema.index({ depositStatus: 1, proposalAcceptedAt: -1 });
webServiceRequestSchema.index({ depositInvoiceNumber: 1 }, { unique: true, sparse: true });
webServiceRequestSchema.index({ finalInvoiceNumber: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model("WebServiceRequest", webServiceRequestSchema);
module.exports.STATUS_OPTIONS = STATUS_OPTIONS;
module.exports.CONTACT_TYPE_OPTIONS = CONTACT_TYPE_OPTIONS;
module.exports.PROPOSAL_STATUS_OPTIONS = PROPOSAL_STATUS_OPTIONS;
module.exports.DEPOSIT_STATUS_OPTIONS = DEPOSIT_STATUS_OPTIONS;
module.exports.DEPOSIT_PAYMENT_METHOD_OPTIONS = DEPOSIT_PAYMENT_METHOD_OPTIONS;
module.exports.TEST_INVOICE_STATUS_OPTIONS = TEST_INVOICE_STATUS_OPTIONS;
module.exports.FINAL_PAYMENT_STATUS_OPTIONS = FINAL_PAYMENT_STATUS_OPTIONS;
module.exports.PAYMENT_PLAN_OPTIONS = PAYMENT_PLAN_OPTIONS;

module.exports.PROJECT_STAGE_OPTIONS = PROJECT_STAGE_OPTIONS;
module.exports.PROJECT_TASK_STATUS_OPTIONS = PROJECT_TASK_STATUS_OPTIONS;
module.exports.PROJECT_TASK_DECISION_OPTIONS = PROJECT_TASK_DECISION_OPTIONS;
