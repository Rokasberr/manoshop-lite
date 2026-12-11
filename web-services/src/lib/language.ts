const pathname = window.location.pathname;
export const isEnglish = /^\/en(?:\/|$)/.test(pathname);
export const pagePath = (isEnglish ? pathname.slice(3) : pathname).replace(/\/+$/, "") || "/";

export function copy(lithuanian: string, english: string) {
  return isEnglish ? english : lithuanian;
}

export function localPath(path: string) {
  return isEnglish ? `/en${path}` : path;
}

export function setPageMetadata(title: string, description: string) {
  const url = `https://web.stilloak-studio.com${localPath(pagePath)}`;
  document.title = title;
  document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute("href", url);
  const metadata = {
    'name="description"': description,
    'property="og:title"': title,
    'property="og:description"': description,
    'property="og:url"': url,
    'name="twitter:title"': title,
    'name="twitter:description"': description
  };
  Object.entries(metadata).forEach(([attribute, value]) => {
    document.head.querySelector(`meta[${attribute}]`)?.setAttribute("content", value);
  });
}
