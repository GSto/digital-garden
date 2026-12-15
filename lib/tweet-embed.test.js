const test = require("node:test");
const assert = require("node:assert");
const markdownIt = require("markdown-it");
const tufteMarkdown = require("./tufte-markdown");
const { tweetEmbed, renderTweet, readableDate } = require("./tweet-embed");

const md = markdownIt({ html: true }).use(tufteMarkdown).use(tweetEmbed);

const tweet = {
  url: "https://twitter.com/visakanv/status/1641721793160552448",
  name: "Visakan Veerasamy",
  username: "visakanv",
  date: "Fri Mar 31 08:39:11 +0000 2023",
  text: "joy is freedom",
  photos: [{ src: "/assets/blog/post/tweet-1.png", alt: "" }],
};

function fence(data) {
  return "```tweet\n" + JSON.stringify(data, null, 2) + "\n```\n";
}

test("a tweet fence renders a card with author, handle, text, photo and link", () => {
  const html = md.render(fence(tweet));
  assert.match(html, /<blockquote class="tweet" cite="https:\/\/twitter\.com\/visakanv\/status\/1641721793160552448">/);
  assert.match(html, /<span class="tweet-name">Visakan Veerasamy<\/span> <span class="tweet-handle">@visakanv<\/span>/);
  assert.match(html, /<p class="tweet-text">joy is freedom<\/p>/);
  assert.match(html, /<img class="tweet-photo" src="\/assets\/blog\/post\/tweet-1\.png" alt="Image attached to the post" loading="lazy">/);
  assert.match(html, /<a class="tweet-link" href="https:\/\/twitter\.com\/visakanv\/status\/1641721793160552448">Mar 31, 2023 · View on X<\/a>/);
});

test("other fences still render as code and quilts still work", () => {
  assert.match(md.render("```js\nlet a = 1;\n```\n"), /<pre><code class="language-js">let a = 1;/);
  assert.match(md.render("```quilt\n![a](/a.png)\n![b](/b.png)\n```\n"), /<figure class="quilt">/);
});

test("tweet text is escaped and keeps line breaks and paragraphs", () => {
  const html = renderTweet({ ...tweet, photos: [], text: "<b>hi</b> & \"bye\"\nline two\n\nsecond paragraph" });
  assert.match(html, /<p class="tweet-text">&lt;b&gt;hi&lt;\/b&gt; &amp; &quot;bye&quot;<br>line two<\/p>\n<p class="tweet-text">second paragraph<\/p>/);
});

test("a tweet with no photos renders no photo block", () => {
  assert.doesNotMatch(renderTweet({ ...tweet, photos: [] }), /tweet-photos/);
});

test("a quoted tweet renders nested inside the card", () => {
  const html = renderTweet({ ...tweet, photos: [], quoted: { url: "https://x.com/a/status/1", name: "A", username: "a", text: "inner" } });
  assert.match(html, /<blockquote class="tweet tweet-quoted" cite="https:\/\/x\.com\/a\/status\/1">[\s\S]*inner[\s\S]*<\/blockquote>\n[\s\S]*Mar 31, 2023 · View on X/);
});

test("both Substack date formats read as the same style", () => {
  assert.strictEqual(readableDate("Thu Mar 30 19:16:43 +0000 2023"), "Mar 30, 2023");
  assert.strictEqual(readableDate("2026-01-14T04:58:53.000Z"), "Jan 14, 2026");
  assert.strictEqual(readableDate("not a date"), "");
});

test("a tweet without a url, or with invalid JSON, fails loudly", () => {
  assert.throws(() => renderTweet({ name: "x" }), /needs a url/);
  assert.throws(() => md.render("```tweet\n{not json\n```\n"), /Invalid tweet block JSON/);
});

test("a quoted tweet without a url renders with no meta line and no cite", () => {
  const html = renderTweet({ ...tweet, photos: [], quoted: { name: "The Independent", username: "Independent", text: "Something weird" } });
  const inner = html.match(/<blockquote class="tweet tweet-quoted">[\s\S]*?<\/blockquote>/)[0];
  assert.match(inner, /The Independent<\/span> <span class="tweet-handle">@Independent<\/span>/);
  assert.match(inner, /<p class="tweet-text">Something weird<\/p>/);
  assert.doesNotMatch(inner, /tweet-meta|cite=/);
  assert.strictEqual((html.match(/class="tweet-meta/g) || []).length, 1);
});

test("an image-only tweet renders no text paragraph", () => {
  const html = renderTweet({ ...tweet, text: "" });
  assert.doesNotMatch(html, /tweet-text/);
  assert.match(html, /tweet-photo/);
});
