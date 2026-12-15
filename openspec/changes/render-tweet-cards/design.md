# Design

## Context

See proposal.md for motivation and the specs for required behaviour.

Current state:

1. `_scripts/substack-sync/convert.js` turns `div.twitter-embed` into `[Post by Name (@handle)](url)` in `embedLink()`. Turndown treats these empty divs as blank, so `embedLink()` runs from both the `embeds` rule and `blankReplacement`.
2. Images registered through the converter's `addImage(src)` are downloaded by the sync and kept; files in `assets/blog/<slug>/` that no post references are deleted. `imageTarget()` names non-Substack-CDN images by a SHA-256 of the URL.
3. The trial (commit `5460c34`) added `lib/tweet-embed.js`, a markdown-it fence renderer for `tweet` blocks registered in `.eleventy.js`, card styles in `assets/style.css`, and hand-written blocks with hand-named photos in `blog/the-wordpressificaion-of-work.md`.

Facts from the live Substack data (fetched 2026-12-15, 79 posts):

1. 15 tweet embeds in 10 posts. Every embed has a URL.
2. `full_text` can hold HTML (`<span class="tweet-fake-link">@GRITCULT</span>`) and entities. One tweet has empty text and a photo.
3. `date` comes as both `Thu Mar 30 19:16:43 +0000 2023` and ISO 8601.
4. Photos: 6 across 5 tweets, all `pbs.substack.com/media/…`, none with alt text.
5. One quoted tweet, carrying only `full_text`, `username` and `name`. Its text ends in a `t.co` link.
6. One tweet has `profile_image_url`; 14 do not. No tweet has a video.

## Goals / Non-Goals

**Goals:**
- Markdown that diffs cleanly: the same embed always produces the same block, so a second sync with no Substack changes writes nothing.
- Card markup lives only in the site renderer, so restyling cards never needs a re-sync.

**Non-Goals:**
- Avatars. Only 1 of 15 tweets has one; showing it on one card would make the cards inconsistent.
- Video playback. No synced tweet has a video. A future video tweet renders as a card with any preview photos and the link to X.
- Live data such as like counts, which go stale.
- Turning tweet links written in prose into cards.

## Decisions

### 1. A `tweet` fence holding JSON

The block is a fenced code block with info string `tweet` and a JSON body, written with `JSON.stringify(data, null, 2)` and keys in a fixed order: `url`, `name`, `username`, `date`, `text`, `photos`, `quoted`. `photos` is an array of `{ "src", "alt" }` with site paths. `quoted` is present only when the embed has a quoted tweet, as `{ "name", "username", "text" }`. Backticks in the JSON are written as `\u0060`, so a tweet containing three backticks cannot close the fence early.

*Alternative:* raw HTML in the Markdown. Rejected: it puts card markup in 10 synced files and makes any restyle a re-sync. *Alternative:* YAML front matter inside the fence. Rejected: needs a YAML parser in the renderer, and JSON round-trips exactly.

### 2. Text cleanup in the converter

The converter parses `full_text` as an HTML fragment and takes its text content, which drops markup and decodes entities. It trims whitespace and removes a trailing `https://t.co/…` URL, which on X is the attachment link. Other text, including inline URLs, is kept as written. The renderer escapes everything and does not linkify.

### 3. Photos through the existing image pipeline

Each `photos[].img_url` goes through `addImage()`, so the photo is downloaded, kept, and named by `imageTarget()` like any other post image. Alt text is the photo's `alt_text` when present, otherwise empty; the renderer supplies "Image attached to the post" for empty alt.

The trial post's hand-named `tweet-<id>-1.*` files will no longer be referenced after the re-sync, so the sync's stale-file cleanup deletes them.

### 4. Dates normalized to ISO 8601

The converter writes `new Date(date).toISOString()`. An unparseable date becomes `null`, and the card then shows "View on X" with no date. This keeps the block stable across both Substack formats.

### 5. Quoted tweets render without a URL

`renderTweet()` requires `url` only on the outer card. A nested quoted card shows name, handle and text, with no date or link line, because Substack gives no URL or date for it.

## Risks / Trade-offs

- [Substack changes its embed data shape] → The converter fails loudly on a tweet embed without a URL, naming the post. Missing optional fields become empty values, not errors.
- [The first sync after this change rewrites 10 posts at once] → Expected and one-off. Task 3.2 checks that a second sync writes nothing.
- [Dropping a trailing `t.co` link could drop a real link] → In the live data it is always the attachment link. The tweet itself stays one click away through "View on X".
- [Tweet text appears on the site as quoted text] → It is the same content Substack already published in each post.
