# Design

## Context

See proposal.md for motivation and specs/blog-posts/spec.md for required behaviour.

Current state:

1. `blog.html` (layout `page.html`, permalink `/blog/`) loops over `collections.posts`. That collection is built in `.eleventy.js` from `blog/*.md` and sorted newest first.
2. Post front matter carries `postType` (one string: "articles" 40, "at the edges" 20, "product thinking" 18) and `blogchains` (an array, 0 or 1 entries today: Prompt Protocols 14, Career Ownership 5, Financial Agency 3, Edge of Uncertainty 3, Product Roundup 1).
3. `layouts/post.html` renders the type and blogchains as `<span class="post-type">` and `<span class="post-blogchain">`.
4. The header nav marks "Blog" active when `page.url contains '/blog'`, so every new URL under `/blog/` is covered with no nav change.
5. `includes/head.html` builds the document title from `title`.
6. Eleventy is `1.0.0-canary.10`, Liquid with `dynamicPartials: false`, so include names must be literal strings. `lib/` is in `.eleventyignore`.

Eleventy paginates one dataset per template and cannot paginate inside a pagination, so it cannot natively build "every type, 20 posts per page" from one template.

## Goals / Non-Goals

**Goals:**
- One template and one entry include for every listing page, so the index, type and blogchain pages cannot drift apart.
- Grouping, slugging and page-splitting logic that is unit-testable without running Eleventy.

**Non-Goals:**
- An overview page listing all types or all blogchains (`/blog/type/`, `/blog/blogchain/`).
- Per-type or per-blogchain RSS feeds.
- Showing type or blogchain labels on index entries.
- Numbered page links beyond Newer, Older and "Page n of m".

## Decisions

### 1. Pre-chunk listings into one collection, paginate it with size 1

A helper module `lib/blog-listings.js` takes the sorted posts and returns a flat array of listing pages. Each entry holds the listing kind (`index`, `type` or `blogchain`), its display name, its URL, page number, page count, the newer and older page URLs (or nothing), and its slice of up to 20 posts. `.eleventy.js` registers it as a `blogListings` collection.

A single template, `blog.html`, paginates over `collections.blogListings` with `size: 1`, `alias: listing`, and `permalink: "{{ listing.url }}"`. The index is built as one more group (every post, base URL `/blog/`), so it goes through the same code path.

*Alternative:* keep Eleventy's native pagination on `blog.html` and add separate type and blogchain templates fed by pre-chunked collections. Rejected: two ways of computing page URLs and pager links for the same behaviour. *Alternative:* one template per type and blogchain. Rejected: new Substack sections or tags would need new files by hand.

### 2. Shared entry and pager markup

Move the current `<li class="post-entry">` markup into `includes/post-entry.html` and add `includes/pager.html`. The template renders a heading from the listing kind: "Blog" plus the RSS link for the index; the name with a small "Post type" or "Blogchain" label above it for the others.

The pager is a `<nav class="pager sans" aria-label="Pagination">` containing a Newer link with `rel="prev"`, "Page n of m", and an Older link with `rel="next"`. It renders only when the page count is above 1.

### 3. Slugs: lowercase, non-alphanumeric runs to one hyphen

`slug("at the edges") === "at-the-edges"`, `slug("Prompt Protocols") === "prompt-protocols"`. Leading and trailing hyphens are trimmed. The helper throws when two different names in the same kind produce one slug, naming both values. `.eleventy.js` also registers the function as a `listingSlug` Liquid filter so `layouts/post.html` builds its type and blogchain links with the same function the listing URLs use.

*Alternative:* Eleventy's built-in `slug` filter. Rejected: it is a separate implementation in a canary build, and the listing URLs are computed in JS, so the two could disagree on punctuation.

### 4. Per-page title through `eleventyComputed`

`blog.html` sets `eleventyComputed.title` from the listing: "Blog" for index page 1, "Blog, page 2" after that, the type or blogchain name for those listings, and ", page n" appended past page 1. `head.html` already turns `title` into the document title.

### 5. Ordering and grouping rules

Each group keeps the order of `collections.posts` (newest first), so listing pages are newest first without a second sort. Groups are ordered by kind (index, then types, then blogchains) and by name within a kind, so the build output is deterministic. A post with an empty `blogchains` array joins no blogchain group. A post with no `postType` is a sync bug and makes the helper throw.

## Risks / Trade-offs

- [`eleventyComputed` or Liquid permalinks behave differently in `1.0.0-canary.10` than in 1.0 stable] → Task 3.1 checks the built `_site` paths and titles before any styling work.
- [Old `/blog/` deep links] → None exist; `/blog/` stays page 1, and the only new URLs are additions.
- [A listing page and a post sharing a URL] → Post slugs are one path segment under `/blog/`; listing pages live at `/blog/page/…`, `/blog/type/…` and `/blog/blogchain/…`, which are two or more segments. Eleventy fails the build on a duplicate permalink regardless.
- [Changing a type or blogchain name on Substack changes its listing URL] → Accepted. These pages are new and nothing external links to them yet.
