# Tasks

## 1. Renderer

- [x] 1.1 Let `renderTweet()` in `lib/tweet-embed.js` render a nested quoted tweet with no `url`, showing name, handle and text and no meta line, while still throwing when the outer card has no URL; verify a unit test in `lib/tweet-embed.test.js` renders a URL-less quoted tweet and the existing no-URL test still throws
- [x] 1.2 Make the renderer omit the text paragraph when `text` is empty, and verify a unit test for an image-only tweet has no `tweet-text` element

## 2. Converter

- [x] 2.1 Cut three fixtures from the live Substack data into `_scripts/substack-sync/test/fixtures/`: `tweet-markup.html` (the GSto embed with a `tweet-fake-link` span), `tweet-photo.html` (the image-only Laura Wendel embed) and `tweet-quoted.html` (the Melissa Graeber embed with a quoted tweet), add them to the fixture marker list in `convert.test.js`, and verify that test passes
- [x] 2.2 Replace the tweet branch of `embedLink()` in `convert.js` with a `tweet` fence per design.md decisions 1, 2 and 4 (fixed key order, `\u0060` for backticks, plain text from the HTML fragment, trailing `t.co` link removed, ISO date), throwing on a missing URL; update the existing `tweet.html` test to expect the block, and verify new tests for markup removal and entity decoding, ISO dates from both Substack formats, the quoted tweet, a tweet containing three backticks, and the missing-URL error
- [x] 2.3 Register each tweet photo through `addImage()` and write its site path and alt text into `photos`; verify a test on `tweet-photo.html` that `images` contains the photo and the block's `src` is the same `/assets/blog/s/…` path
- [x] 2.4 Verify each converted tweet fixture renders through the site's markdown pipeline (tufte-markdown plus `tweetEmbed`) as a card, in a test in `convert.test.js`
- [x] 2.5 Update the "Tweet embeds" line in the substack-sync section of `CLAUDE.md`, if there is one, or add a line under Key Systems naming `lib/tweet-embed.js` and the `tweet` block format; verify the paths it names exist

## 3. Sync and content

- [ ] 3.1 Run `npm run sync` and verify the summary reports 10 posts updated and the expected tweet photos downloaded, `git diff --stat blog/` lists exactly the 10 posts with tweet embeds, no `[Post by ` line remains in `blog/`, and the trial's `tweet-<id>-1.*` files were removed
- [ ] 3.2 Run `npm run sync` a second time and verify it reports no new, updated or removed posts and no image changes
- [ ] 3.3 Build the site and verify every one of the 10 posts contains as many `blockquote class="tweet"` cards as it had embeds (15 in total), every `tweet-photo` `src` resolves to a built file, and no built page references `pbs.substack.com`, `twimg.com`, `twitter.com/widgets` or `platform.twitter.com`

## 4. Integration checks

- [ ] 4.1 Verify in a browser, at desktop width and at 375 pixels in light and dark mode, the cards in "the WordPressification of work", the quoted tweet in `dose-of-disorder-2` and the image-only tweet in `drowning-below-the-llm`: card width matches the paragraphs on desktop, no horizontal scroll, text contrast at least 4.5:1, no hyphenation, and no network request to X or Substack hosts
- [ ] 4.2 Verify `_site/blog/feed.xml` parses as XML and contains the cards with absolute photo URLs
- [ ] 4.3 Run `openspec validate render-tweet-cards --strict` and `npm test`, and verify both pass

## Workflow follow-up

- Archive the change after review, syncing the deltas into `openspec/specs/blog-sync/spec.md` and `openspec/specs/blog-posts/spec.md`.
