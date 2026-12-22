/** Turns WordPress addresses into paths of this app, so every link navigates without a page load. */
export type PageMap = Record<string, string>;

export function localPath(url: string, origin: string, pages: PageMap): string {
  if (!url || url.startsWith("#") || /^(mailto|tel):/i.test(url)) return url;
  let parsed: URL;
  try {
    parsed = new URL(url, origin);
  } catch {
    return "#";
  }
  if (!/^https?:$/.test(parsed.protocol)) return "#";
  if (parsed.host !== new URL(origin).host || parsed.pathname.startsWith("/wp-content/")) return url;

  const query = parsed.searchParams;
  let path = parsed.pathname.replace(/\/+$/, "") || "/";
  const pageId = query.get("page_id");
  if (pageId) {
    path = pages[pageId] ?? "/";
    query.delete("page_id");
  }
  if (path === "/" && [...query.keys()].some((key) => /^(product_|pa_)/.test(key))) path = "/shop";

  if (path === "/my-account") {
    if (query.get("action") === "register") return "/register";
    if (query.has("lost-password")) return "/forgot-password";
  }
  const rest = query.toString();
  return path + (rest ? `?${rest}` : "") + parsed.hash;
}

/** Rewrites every link in a WordPress response, including links inside HTML fields. */
export function localizeLinks<T>(value: T, origin: string, pages: PageMap): T {
  const walk = (node: unknown, key: string): unknown => {
    if (typeof node === "string") {
      if (key === "url") return localPath(node, origin, pages);
      return node.includes("<a ")
        ? node.replace(/(<a\s[^>]*?href=")([^"]*)"/gi, (_, start, href) => `${start}${localPath(href.replace(/&amp;|&#038;/g, "&"), origin, pages).replace(/&/g, "&amp;")}"`)
        : node;
    }
    if (Array.isArray(node)) return node.map((item) => walk(item, ""));
    if (node && typeof node === "object") {
      return Object.fromEntries(Object.entries(node).map(([name, item]) => [name, walk(item, name)]));
    }
    return node;
  };
  return walk(value, "") as T;
}
