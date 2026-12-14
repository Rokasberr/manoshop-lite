export const searchLinks = {
  "/svetainiu-kurimas": "Svetainių kūrimas",
  "/svetainiu-atnaujinimas": "Svetainių atnaujinimas",
  "/kainos": "Kainos",
  "/darbai": "Atrinkti darbai",
  "/kontaktai": "Gauti pasiūlymą"
} as const;

export type SearchPath = keyof typeof searchLinks;
