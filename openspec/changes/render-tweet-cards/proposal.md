# Proposal

## Why

Substack posts embed tweets as rich cards, but the sync turns each one into a bare "Post by …" link, so readers lose the quote that the post is reacting to. Substack's embed already carries the tweet's text, author, date, photos and any quoted tweet, so the site can show the tweet itself without a screenshot service or X's embed script. A hand-converted trial on "the WordPressification of work" (commit `5460c34`) confirmed the card approach.

## What Changes

- The sync writes each Substack tweet embed as a `tweet` fenced block of JSON (URL, author name and handle, date, plain text, local photo paths, quoted tweet) instead of a link.
- The sync downloads tweet photos into the post's asset folder, like other post images.
- The site renders each `tweet` block as a static card: author, handle, text, photos, any quoted tweet nested inside, and a dated "View on X" link. No script or request goes to X or Substack.
- Re-running the sync converts all 15 tweet embeds across 10 synced posts, and replaces the trial post's hand-made blocks and hand-named photos with the sync's own output.
- Tweet links written in a post's prose are not embeds and stay ordinary links.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `blog-sync`: tweet embeds become tweet blocks rather than links, and tweet photos are downloaded as local images.
- `blog-posts`: post pages render tweet blocks as static tweet cards.

## Impact

- `_scripts/substack-sync/convert.js` and its tests: new tweet block output, text cleanup, photo registration.
- `lib/tweet-embed.js` and its tests: quoted tweets without a URL; already registered in `.eleventy.js` by the trial.
- `assets/style.css`: tweet card styles, already added by the trial.
- 10 files in `blog/` and their `assets/blog/<slug>/` folders change on the next sync. No new dependencies.
