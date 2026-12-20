// Open a URL in the phone's own Safari instead of a real browser tab.
export const browse = (url) => dispatchEvent(new CustomEvent("phone-browse", { detail: url }));

// Sites that refuse to be framed (X-Frame-Options / frame-ancestors): Safari shows a card to open them in a real tab.
const BLOCKED = ["bemovil.net", "blokay.com", "refacil.co", "refacil.com", "pronty.co", "github.com", "netflix.com", "claude.ai", "chatgpt.com"];
export const host = (url) => {
  try {
    return new URL(url, location.href).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};
export const frameable = (url) => !BLOCKED.some((d) => host(url) === d || host(url).endsWith("." + d));
