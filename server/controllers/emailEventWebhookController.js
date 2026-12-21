const crypto = require("crypto");

const EmailDelivery = require("../models/EmailDelivery");
const WebServiceRequest = require("../models/WebServiceRequest");

const EVENT_STATUS = {
  delivered: "delivered",
  "email.delivered": "delivered",
  bounced: "bounced",
  "email.bounced": "bounced",
  complained: "complained",
  "email.complained": "complained",
  spam: "complained",
};

const INQUIRY_EVENT_STATUS = {
  delivered: "delivered",
  "email.delivered": "delivered",
  blocked: "failed",
  hard_bounce: "failed",
  invalid_email: "failed",
  error: "failed",
  bounced: "failed",
  "email.bounced": "failed",
};

const safeEqual = (received, expected) => {
  const left = Buffer.from(String(received || ""));
  const right = Buffer.from(String(expected || ""));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
};

const handleEmailEventWebhook = async (req, res) => {
  const configuredSecret = process.env.EMAIL_EVENT_WEBHOOK_SECRET?.trim() || "";
  if (!configuredSecret) return res.status(503).json({ message: "El. laiškų būsenų webhook dar nesukonfigūruotas." });
  if (!safeEqual(req.headers["x-email-webhook-secret"], configuredSecret)) return res.status(401).json({ message: "Neleistina webhook užklausa." });

  const eventType = String(req.body?.type || req.body?.event || "").trim().toLowerCase();
  const messageId = String(req.body?.messageId || req.body?.message_id || req.body?.["message-id"] || req.body?.data?.message_id || "").trim();
  const deliveryStatus = EVENT_STATUS[eventType];
  const inquiryStatus = INQUIRY_EVENT_STATUS[eventType];
  if ((!deliveryStatus && !inquiryStatus) || !messageId) {
    return res.status(400).json({ message: "Webhook įvykio duomenys netinkami." });
  }

  const now = new Date();
  const delivery = deliveryStatus && await EmailDelivery.findOneAndUpdate(
    { messageId },
    { $set: { deliveryStatus, deliveryStatusAt: now } },
    { new: true }
  );
  if (delivery || !inquiryStatus) return res.json({ received: true, matched: Boolean(delivery) });

  const messageTag = Array.isArray(req.body?.tags)
    ? req.body.tags.find((tag) => typeof tag === "string" && /^web-inquiry-WEB-\d{4}-[A-F0-9]{8}$/.test(tag))
    : null;
  const recipient = String(req.body?.email || "").trim().toLowerCase();
  const candidates = [{ "initialReply.messageId": messageId }];
  if (messageTag && recipient) {
    candidates.push({
      requestNumber: messageTag.slice("web-inquiry-".length),
      email: recipient,
      "initialReply.state": { $in: ["sending", "accepted", "failed"] },
    });
  }

  const inquiry = await WebServiceRequest.findOneAndUpdate(
    { $or: candidates, "initialReply.state": { $ne: "delivered" } },
    { $set: {
      "initialReply.state": inquiryStatus,
      "initialReply.messageId": messageId,
      "initialReply.deliveryUpdatedAt": now,
    } },
    { new: true }
  );
  return res.json({ received: true, matched: Boolean(inquiry) });
};

module.exports = { handleEmailEventWebhook };
