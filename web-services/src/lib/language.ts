const pathname = typeof window === "undefined" ? "/" : window.location.pathname;
export const isEnglish = /^\/en(?:\/|$)/.test(pathname);
export const pagePath = (isEnglish ? pathname.slice(3) : pathname).replace(/\/+$/, "") || "/";

export function copy(lithuanian: string, english: string) {
  return isEnglish ? english : lithuanian;
}

export function localPath(path: string) {
  return isEnglish ? `/en${path === "/" ? "" : path}` : path;
}
