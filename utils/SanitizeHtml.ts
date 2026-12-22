import DOMPurify from "isomorphic-dompurify";

const YOUTUBE_EMBED_SRC =
  /^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com)\/embed\/[A-Za-z0-9_-]+(\?[A-Za-z0-9_=&%-]*)?$/;

let hookRegistered = false;

const ensureYoutubeHook = () => {
  if (hookRegistered || typeof DOMPurify.addHook !== "function") {
    return;
  }
  hookRegistered = true;
  DOMPurify.addHook("uponSanitizeElement", (node) => {
    if (node.nodeName && node.nodeName.toLowerCase() === "iframe") {
      const element = node as Element;
      const src = element.getAttribute("src") ?? "";
      if (!YOUTUBE_EMBED_SRC.test(src)) {
        element.parentNode?.removeChild(element);
      }
    }
  });
};

ensureYoutubeHook();

export const sanitizeRichHtml = (html: string): string => {
  ensureYoutubeHook();
  return DOMPurify.sanitize(html, {
    ADD_TAGS: ["iframe"],
    ADD_ATTR: [
      "allow",
      "allowfullscreen",
      "frameborder",
      "scrolling",
      "data-spoiler",
      "data-youtube-video",
    ],
  });
};
