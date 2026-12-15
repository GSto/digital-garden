# Proposal

## Why

`/blog/` lists all 78 synced posts on one page, and the list grows with every sync. Each post page names its post type and blogchains as plain text, so a reader who likes "Prompt Protocols" has no way to find the other 13 posts in it.

## What Changes

- `/blog/` shows 20 posts per page. Page 1 stays at `/blog/`; later pages live at `/blog/page/<n>/`. Each page links to the newer and older pages and says which page the reader is on.
- New listing pages for each post type at `/blog/type/<slug>/` and each blogchain at `/blog/blogchain/<slug>/`. They use the same entry layout and the same 20-per-page pagination as `/blog/`.
- On post pages, the post type and each blogchain become links to their listing pages.
- The RSS feed is unchanged and keeps every post.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `blog-posts`: the blog index becomes paginated; post type and blogchain labels on post pages become links; new type and blogchain listing pages are added.

## Impact

- `blog.html` gains Eleventy pagination; its entry markup moves to a shared include used by all three listing templates.
- New listing templates for types and blogchains, backed by new collections in `.eleventy.js` built by a small helper module with unit tests.
- `layouts/post.html` links the type and blogchain labels.
- `assets/style.css` gains pager styles, including dark mode.
- `npm test` gains the helper's tests. No new dependencies.
