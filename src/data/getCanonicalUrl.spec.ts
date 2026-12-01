import { describe, expect, it } from "bun:test";
import { getCanonicalUrl } from "./getCanonicalUrl";

const site = new URL("https://which-node.js.org");

describe("getCanonicalUrl", () => {
  it("should use the site root for the home page", () => {
    const canonicalUrl = getCanonicalUrl("/", site);
    expect(canonicalUrl).toBe("https://which-node.js.org/");
  });

  it("should use the site root for the built home page", () => {
    const canonicalUrl = getCanonicalUrl("/index.html", site);
    expect(canonicalUrl).toBe("https://which-node.js.org/");
  });

  it("should leave the pathname of a served page as it is", () => {
    const canonicalUrl = getCanonicalUrl("/faq", site);
    expect(canonicalUrl).toBe("https://which-node.js.org/faq");
  });

  it("should remove the extension from the pathname of a built page", () => {
    const canonicalUrl = getCanonicalUrl("/faq.html", site);
    expect(canonicalUrl).toBe("https://which-node.js.org/faq");
  });
});
