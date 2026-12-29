export const searchLinks = {
  "/svetainiu-kurimas": "Svetainių kūrimas",
  "/svetainiu-atnaujinimas": "Svetainių atnaujinimas",
  "/rezervaciju-sistemos": "Rezervacijų sistemos",
  "/svetaine-grozio-salonui": "Svetainės grožio salonams",
  "/el-parduotuviu-kurimas": "El. parduotuvių kūrimas",
  "/kainos": "Kainos",
  "/darbai": "Atrinkti darbai",
  "/kontaktai": "Gauti pasiūlymą"
} as const;

export type SearchPath = keyof typeof searchLinks;
