const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "h2",
  "h3",
  "h4",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "ul",
  "ol",
  "li",
  "blockquote",
  "a",
]);

const DROP_CONTENT_TAGS = new Set(["script", "style", "iframe", "object", "embed", "svg", "math", "template", "noscript"]);

function escapeText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeAttribute(value: string): string {
  return escapeText(value).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function findTagEnd(html: string, start: number): number {
  let quote = "";
  for (let i = start; i < html.length; i += 1) {
    const char = html[i];
    if (quote) {
      if (char === quote) quote = "";
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === ">") {
      return i;
    }
  }
  return -1;
}

function safeHref(rawTag: string): string | null {
  const match = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i.exec(rawTag);
  const href = (match?.[1] ?? match?.[2] ?? match?.[3] ?? "").trim();
  if (!href) return null;
  if (!/^(https?:\/\/|\/(?!\/)|#)/i.test(href)) return null;
  return href;
}

/**
 * Allowlist sanitizer for admin article HTML.
 * Text is escaped, unsafe tags are removed, and only a small set of formatting tags is kept.
 */
export function sanitizeArticleHtml(input: string): string {
  const html = String(input ?? "");
  let output = "";
  let index = 0;
  let dropDepth = 0;
  let dropTag = "";

  while (index < html.length) {
    const lt = html.indexOf("<", index);
    if (lt === -1) {
      if (dropDepth === 0) output += escapeText(html.slice(index));
      break;
    }

    if (dropDepth === 0) output += escapeText(html.slice(index, lt));

    if (html.startsWith("<!--", lt)) {
      const commentEnd = html.indexOf("-->", lt + 4);
      index = commentEnd === -1 ? html.length : commentEnd + 3;
      continue;
    }

    const gt = findTagEnd(html, lt + 1);
    if (gt === -1) {
      if (dropDepth === 0) output += escapeText(html.slice(lt));
      break;
    }

    const rawTag = html.slice(lt + 1, gt).trim();
    index = gt + 1;
    if (!rawTag) continue;

    const nameMatch = /^\/?\s*([a-zA-Z0-9-]+)/.exec(rawTag);
    const name = nameMatch?.[1]?.toLowerCase() ?? "";
    if (!name) continue;
    const isClosing = rawTag.startsWith("/");
    const selfClosing = /\/\s*$/.test(rawTag);

    if (DROP_CONTENT_TAGS.has(name)) {
      if (isClosing) {
        if (dropDepth > 0 && dropTag === name) {
          dropDepth -= 1;
          if (dropDepth === 0) dropTag = "";
        }
      } else if (!selfClosing) {
        dropDepth += 1;
        dropTag = name;
      }
      continue;
    }

    if (dropDepth > 0) continue;
    if (!ALLOWED_TAGS.has(name)) continue;

    if (name === "br") {
      if (!isClosing) output += "<br />";
      continue;
    }
    if (isClosing) {
      output += `</${name}>`;
      continue;
    }
    if (name === "a") {
      const href = safeHref(rawTag);
      output += href
        ? `<a href="${escapeAttribute(href)}" rel="noopener noreferrer nofollow" target="_blank">`
        : "<a>";
      continue;
    }
    output += `<${name}>`;
  }

  return output;
}
