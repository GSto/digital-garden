const tufteMarkdown = require('./lib/tufte-markdown');
const pluginRss = require("@11ty/eleventy-plugin-rss");
const blogListings = require("./lib/blog-listings");
const { tweetEmbed } = require("./lib/tweet-embed");

module.exports = function (eleventyConfig) {
  const markdownIt = require("markdown-it");
  const markdownItOptions = {
    html: true,
    linkify: true,
  };

  const md = markdownIt(markdownItOptions)
    .use(tufteMarkdown)
    .use(tweetEmbed)
    .use(function (md) {
      // Recognize Mediawiki links ([[text]])
      md.linkify.add("[[", {
        validate: /^\s?([^\[\]\|\n\r]+)(\|[^\[\]\|\n\r]+)?\s?\]\]/,
        normalize: (match) => {
          const parts = match.raw.slice(2, -2).split("|");
          parts[0] = parts[0].replace(/\.(md|markdown)\s?$/i, "");
          match.text = (parts[1] || parts[0]).trim();
          match.url = `/notes/${parts[0].trim()}/`;
        },
      });
    });

    eleventyConfig.setLibrary("md", md);

  eleventyConfig.addFilter("markdownify", (string) => {
    return md.render(string);
  });

  eleventyConfig.setLibrary("md", md);

  eleventyConfig.addCollection("notes", function (collection) {
    return collection.getFilteredByGlob(["notes/**/*.md"]);
  });

  eleventyConfig.addCollection("pages", function (collection) {
    return collection.getFilteredByGlob(["pages/**/*.md"]);
  });

  eleventyConfig.addCollection("posts", function (collection) {
    return collection.getFilteredByGlob(["blog/*.md"]).sort((a, b) => b.date - a.date);
  });

  eleventyConfig.addCollection("blogListings", function (collection) {
    const posts = collection.getFilteredByGlob(["blog/*.md"]).sort((a, b) => b.date - a.date);
    return blogListings.buildListings(posts, { pageSize: 20 });
  });

  eleventyConfig.addFilter("listingSlug", blogListings.slug);

  eleventyConfig.addFilter("readableDate", (date) =>
    new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })
  );

  eleventyConfig.addFilter("isoDate", (date) => new Date(date).toISOString());

  eleventyConfig.addFilter("dateToRfc822", (date) => new Date(date).toUTCString());
  eleventyConfig.addFilter("getNewestCollectionItemDate", pluginRss.getNewestCollectionItemDate);
  eleventyConfig.addLiquidFilter("htmlToAbsoluteUrls", (html, base) =>
    html ? pluginRss.convertHtmlToAbsoluteUrls(html, base, { closingSingleTag: "slash" }) : ""
  );

  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.addPassthroughCopy({ "lib/tufte-markdown/tufte-markdown.css": "assets/tufte-markdown.css" });
  eleventyConfig.addPassthroughCopy("library");

  // backwards compatibility. Eleventy 1.0.0 changed the default from false -> true
  eleventyConfig.setLiquidOptions({
    dynamicPartials: false,
  });

  return {
    useGitIgnore: false,
    dir: {
      input: "./",
      output: "_site",
      layouts: "layouts",
      includes: "includes",
      data: "_data",
    },
    passthroughFileCopy: true,
  };
};
