/**
 * Display-only clean-up for testimonial text imported from social posts.
 * Removes hashtag runs ("#yapchankor #physiotherapy ...") and stray quote marks.
 * Never rewrites the wording itself.
 */

// Two or more hashtags in a row (spaces/newlines between them), or a hashtag
// that ends the text: social-media tags, not prose.
const HASHTAG_RUN = /(?:#\p{L}[\p{L}\p{N}_]*[ \t]*(?:\r?\n[ \t]*)*){2,}|#\p{L}[\p{L}\p{N}_]*\s*$/gu;
// A lone hashtag used as a word inside a sentence ("our #Puchong branch"): keep the word.
const INLINE_HASHTAG = /#(\p{L}[\p{L}\p{N}_]*)/gu;
const EDGE_QUOTES = /^[\s"'“”‘’「」『』]+|[\s"'“”‘’「」『』]+$/g;

export function cleanTestimonialText(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .replace(HASHTAG_RUN, " ")
    .replace(INLINE_HASHTAG, "$1")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

/** Clean each item and drop the ones that end up empty. */
export function cleanTestimonialList(items: string[] | null | undefined): string[] {
  return (items ?? []).map(cleanTestimonialText).filter(Boolean);
}

/** Strip leading/trailing quote marks so the component can add its own. */
export function stripQuotes(text: string | null | undefined): string {
  return cleanTestimonialText(text).replace(EDGE_QUOTES, "");
}
