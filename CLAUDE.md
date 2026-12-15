# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a personal digital garden built with [Eleventy (11ty)](https://www.11ty.dev/), featuring Roam-style double-bracket links and backlinks. It uses [Tufte CSS](https://edwardtufte.github.io/tufte-css/) for typography and styling, which emphasizes readable typography and sidenotes.

## Development Commands

```bash
npm start           # Start development server with live reload
npm run compile     # Build site to _site/ directory
npm run random      # Run random note script
```

## Architecture

### Directory Structure

- `notes/` - Markdown files for individual notes (the main content)
- `pages/` - Standalone pages outside the notes system
- `layouts/` - HTML templates (`default.html`, `note.html`, `page.html`)
- `includes/` - Reusable template partials (backlinks, head, etc.)
- `lib/` - Core utilities and markdown plugins
- `_data/` - Data files for site metadata and note organization
- `assets/` - CSS files (style.css, tufte.css) and static assets
- `_site/` - Generated output (git-ignored)

### Key Systems

**Wiki-style Linking** (.eleventy.js:13-23)
- Double-bracket syntax `[[note-name]]` or `[[note-name|display text]]` creates internal links
- Links automatically point to `/notes/{slug}/`
- Handled by custom markdown-it plugin

**Backlinks System** (notes/notes.11tydata.js, includes/backlinks.html)
- Tracks bidirectional links between notes
- Uses `getOutboundLinks()` in lib/notes.js to parse wiki-links from content
- Backlinks appear at bottom of each note that at least one other note links to
- A `preview` field is computed for each backlink but never displayed; there are no hover cards

**Blog Listings** (lib/blog-listings.js, blog.html, includes/post-entry.html, includes/pager.html)
- `buildListings()` splits posts into pages of 20 for the index, each post type and each blogchain; `.eleventy.js` exposes them as the `blogListings` collection
- `blog.html` is the only listing template: it paginates `blogListings` with size 1, so one template builds every listing page
- URLs: `/blog/`, `/blog/page/<n>/`, `/blog/type/<slug>/`, `/blog/blogchain/<slug>/`, each with `page/<n>/` after page 1
- The `listingSlug` filter is the same slug function, used by `layouts/post.html` to link type and blogchain labels
- Unit tests in `lib/blog-listings.test.js` run with `npm test`

**Tweet Cards** (lib/tweet-embed.js, _scripts/substack-sync/convert.js)
- `npm run sync` writes each Substack tweet embed as a fenced `tweet` block of JSON: `url`, `name`, `username`, `date` (ISO), `text` (plain), `photos` (`src`, `alt`), and `quoted` when there is a quoted tweet
- Tweet photos are downloaded into `assets/blog/<slug>/` with the post's other images
- `lib/tweet-embed.js` is a markdown-it fence renderer, registered in `.eleventy.js`, that turns each block into a static card; nothing loads from X or Substack
- Card markup lives only in the renderer, so restyling cards needs no re-sync

**Note Organization and Homepage** (_data/noteIndex.js)
- **Controls the primary note index page (homepage)**
- Displays notes organized into topics with three-column layout: leftColumn, centerColumn, rightColumn
- Each topic has title, optional description, and array of notes
- Notes can have nested children for hierarchical organization
- To add/remove notes from homepage or reorganize topics, edit this file

**Tufte Markdown** (lib/tufte-markdown/)
- A self-contained markdown-it plugin, registered with one `.use()` in `.eleventy.js`. It is kept free of Eleventy and site imports so it can be extracted as an npm package.
- Syntax reference: `lib/tufte-markdown/README.md`
  - Sidenotes use footnote syntax `[^1]` or `^[inline]`, and labels starting with `margin` make margin notes.
  - A blockquote's last line starting with `--`, `—` or `- ` becomes its epigraph citation.
  - A solitary image becomes a figure, with its title as the caption. Use `{.fullwidth}` or `{.margin}` for those variants, and a ```` ```quilt ```` fence for image quilts.
  - It also provides h2 sections and `#:` subtitles.
- The plugin registers markdown-it-footnote and markdown-it-attrs itself.
- Run `npm test` for its tests; the README examples are tested too.
- Quilt styles are in `lib/tufte-markdown/tufte-markdown.css`, which is copied to `/assets/tufte-markdown.css`.
- `lib/` is in `.eleventyignore` so the module README is not built as a page.

## Styling Guidelines

**Never use inline styles.** Always define CSS in stylesheets and apply classes.

**Dark Mode:** Both `tufte.css` and `style.css` have `@media (prefers-color-scheme: dark)` blocks. When adding styles that involve colors, ensure dark mode is addressed.

**Tufte CSS Customizations:**
- Blockquotes automatically wrapped in `<div class="epigraph">` (lib/tufte-markdown/epigraphs.js)
- Uses specialized classes: `.sidenote`, `.marginnote`, `.fullwidth`, `.newthought`

## Note Style Guide

**Full style guide at:** `notes/note style guide.md`

When editing markdown files in `notes/`:

### Titles and Structure
- **Note titles should be sentence-like** to show they express a single idea
  - Good: `indexing as a practice`
  - Bad: `writing`
- **Use lowercase** unless containing proper nouns
  - Good: `# the main title`, `## further reading`
  - Bad: `# The Main Title`, `## Links`
- **Headers are hierarchical:** H1 for page title, H2 for sections, H3 for subsections (max 3 levels deep)

### Content Guidelines
- **Prefer paragraphs over bullets** - Bullets are fine for lists, but shouldn't be the default
- **Prefer numbered lists over bulleted lists** - Easier to reference specific points
- **Link generously** - Include both internal wiki-links and external sources
  - Good: `this article about [learning to exercise agency](url)`
  - Bad: `learn to exercise agency: [link](url)` or `[this article](url) about...`
- **Include MLA formatted citations** when referencing sources (adds academic rigor)
- **Use "Further reading"** for link sections at the bottom (not "Links" or "Appendix")

### Writing Quality
- **Avoid fluff words:** just, that, very, really, literally, actually, certainly, probably, basically
- **General proofreading:** Use correct spelling, grammar, and punctuation even though notes are "rough drafts"

## Site Configuration

- Site metadata in `_data/site.js` (title, author, baseurl)
- Note index/organization in `_data/noteIndex.js`
- Google Analytics configuration in `includes/googleAnalytics.html`
