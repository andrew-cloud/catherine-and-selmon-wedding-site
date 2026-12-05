const { HtmlBasePlugin } = require("@11ty/eleventy");
const { DateTime } = require("luxon");
const { minify } = require("html-minifier-terser");

module.exports = function (eleventyConfig) {
  // Rewrites root-relative links (/css/..., /images/..., /#rsvp) to include
  // the path prefix when the site is served from a subfolder, e.g. GitHub
  // Pages at /catherine-and-selmon-wedding-site/. Locally the prefix is "/".
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Minify HTML output, but only for real builds — skip during
  // `eleventy --serve` so dev rebuilds stay fast and readable.
  eleventyConfig.addTransform("htmlmin", async function (content, outputPath) {
    if (
      outputPath &&
      outputPath.endsWith(".html") &&
      process.env.ELEVENTY_RUN_MODE !== "serve"
    ) {
      return minify(content, {
        useShortDoctype: true,
        removeComments: true,
        collapseWhitespace: true,
        minifyCSS: true,
        minifyJS: true,
      });
    }
    return content;
  });

  // --- Passthrough copies ---
  // Compiled CSS bundle (built by postcss before Eleventy runs — see package.json)
  eleventyConfig.addPassthroughCopy({ ".tmp/css": "css" });
  // Decap CMS admin app (static, no build step needed)
  eleventyConfig.addPassthroughCopy({ admin: "admin" });
  // User-uploaded / static images
  eleventyConfig.addPassthroughCopy({ "public/images": "images" });
  // Small progressive-enhancement scripts (e.g. draggable hero photos)
  eleventyConfig.addPassthroughCopy({ "src/js": "js" });
  // robots.txt and sitemap.xml are templated (src/robots.njk,
  // src/sitemap.njk) so they can reference site.url — no passthrough
  // copy needed for them.

  // --- Filters ---
  eleventyConfig.addFilter("readableDate", (dateObj) => {
    if (!dateObj) return "";
    return DateTime.fromJSDate(new Date(dateObj), { zone: "utc" }).toFormat(
      "LLLL d, yyyy"
    );
  });

  eleventyConfig.addFilter("isoDate", (dateObj) => {
    if (!dateObj) return "";
    return DateTime.fromJSDate(new Date(dateObj), { zone: "utc" }).toISODate();
  });

  // --- Shortcodes ---
  eleventyConfig.addShortcode("currentYear", () => `${new Date().getFullYear()}`);

  return {
    // Set by the GitHub Pages workflow; "/" for local dev and other hosts.
    pathPrefix: process.env.PATH_PREFIX || "/",
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site"
    },
    templateFormats: ["njk", "md", "html"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk"
  };
};
