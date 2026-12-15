# Tasks

## 1. Listing helper

- [x] 1.1 Create `lib/blog-listings.js` with a `slug` function (lowercase, non-alphanumeric runs to one hyphen, ends trimmed) and verify unit tests in `lib/blog-listings.test.js` cover "at the edges", "Prompt Protocols", leading/trailing punctuation, and repeated separators
- [x] 1.2 Implement `buildListings(posts, { pageSize: 20 })` returning the flat array of listing pages from design.md decision 1 (kind, name, URL, page number, page count, newer/older URLs, post slice), grouped and ordered per decision 5; verify unit tests cover: 78 posts → index pages at `/blog/`, `/blog/page/2/` … `/blog/page/4/` with 20/20/20/18 posts; exactly 20 posts → one page with no older URL; 40 "articles" → `/blog/type/articles/` and `/blog/type/articles/page/2/`; a post in two blogchains appears in both; empty `blogchains` joins no group; every post appears exactly once across index pages
- [x] 1.3 Make `buildListings` throw on a slug collision within one kind (naming both values) and on a post with no `postType`; verify a unit test for each
- [x] 1.4 Extend the `test` script in `package.json` to also run `node --test lib/blog-listings.test.js`, and verify `npm test` runs all three suites green

## 2. Eleventy wiring

- [x] 2.1 Register a `blogListings` collection in `.eleventy.js` that calls `buildListings` on the sorted posts, and a `listingSlug` Liquid filter backed by the same `slug` function; verify `npm run compile` still succeeds and builds the same set of files as before

## 3. Templates

- [x] 3.1 Move the entry markup from `blog.html` into `includes/post-entry.html`, then turn `blog.html` into the single listing template: pagination over `collections.blogListings` with `size: 1` and `alias: listing`, `permalink: "{{ listing.url }}"`, and `eleventyComputed.title` per design.md decision 4; verify after `npm run compile` that `_site` contains `blog/index.html`, `blog/page/2/` to `blog/page/4/`, the three type pages, `blog/type/articles/page/2/`, and the five blogchain pages, that no `blog/page/1/` or `blog/page/5/` exists, and that the `<title>` of `blog/page/2/` and `blog/type/articles/` match the spec
- [x] 3.2 Render the per-kind heading (index: "Blog" and the RSS link; type/blogchain: "Post type"/"Blogchain" label above the name) and verify in the built HTML that every `/blog/page/<n>/` page has the RSS link and type/blogchain pages do not
- [x] 3.3 Add `includes/pager.html` (Newer `rel="prev"`, "Page n of m", Older `rel="next"`, hidden for single-page listings) and include it in `blog.html`; verify in built HTML: `/blog/` has only Older → `/blog/page/2/`, `/blog/page/2/` shows "Page 2 of 4" with Newer → `/blog/` and Older → `/blog/page/3/`, `/blog/page/4/` has only Newer, and `/blog/blogchain/prompt-protocols/` has no pager
- [x] 3.4 Link the type and blogchain labels in `layouts/post.html` using the `listingSlug` filter, keeping the existing `post-type` and `post-blogchain` classes; verify a "Prompt Protocols" post's built HTML links to `/blog/blogchain/prompt-protocols/` and an "at the edges" post links to `/blog/type/at-the-edges/`, and that every such link in `_site/blog/*/index.html` resolves to a built file
- [x] 3.5 Add a "Blog listings" entry to the Key Systems section of `CLAUDE.md` naming `lib/blog-listings.js`, the `blogListings` collection and the URL scheme; verify the paths it names exist

## 4. Styling

- [x] 4.1 Add `.pager` and listing heading label styles to `assets/style.css`, with dark mode colours in the existing `prefers-color-scheme: dark` block, and give linked type/blogchain labels a hover state; verify with `npm start` in a browser at desktop width and at 375 pixels in light and dark mode on `/blog/page/2/`, `/blog/type/articles/` and a post page: no horizontal scroll, readable contrast, pager centred under the list

## 5. Integration checks

- [x] 5.1 Verify `_site/blog/feed.xml` is byte-identical to a build from `main` before this change
- [x] 5.2 Verify the "Blog" nav item has the `active` class on `/blog/page/2/`, a type page, a blogchain page and a post page, and on no other nav item there
- [x] 5.3 Verify the notes collection is unchanged: the list of built `_site/notes/` files matches a build from `main`
- [x] 5.4 Run `openspec validate paginate-blog-listings --strict` and `npm test`, and verify both pass

## Workflow follow-up

- Archive the change after review, syncing the delta into `openspec/specs/blog-posts/spec.md`.
