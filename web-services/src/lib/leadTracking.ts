import { trackAnalyticsEvent, trackGoogleAdsLead, trackMetaEvent } from "./analytics";
import type { getLeadAttribution } from "./leadAttribution";

export const trackConfirmedLead = (attribution: ReturnType<typeof getLeadAttribution>, packageId: string) => {
  const parameters = {
    lead_source: attribution.source,
    lead_medium: attribution.medium,
    campaign: attribution.campaign || undefined
  };

  trackAnalyticsEvent("generate_lead", parameters);
  trackAnalyticsEvent("lead_submit", parameters);
  trackGoogleAdsLead();

  const metaParameters = {
    content_name: "Svetainės kūrimo užklausa",
    content_category: "web_services",
    package_id: packageId
  };
  trackMetaEvent("Lead", metaParameters);
  trackMetaEvent("Contact", metaParameters);
};
