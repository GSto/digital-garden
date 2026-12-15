function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function readableDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}

function tweetText(text) {
  const trimmed = String(text || "").trim();
  if (!trimmed) return "";
  return trimmed
    .split(/\n{2,}/)
    .map((paragraph) => `<p class="tweet-text">${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`)
    .join("\n");
}

function tweetPhotos(photos) {
  if (!photos || !photos.length) return "";
  const items = photos
    .map((photo) => `<img class="tweet-photo" src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.alt || "Image attached to the post")}" loading="lazy">`)
    .join("\n");
  return `<div class="tweet-photos">\n${items}\n</div>`;
}

function renderTweet(tweet, { nested = false } = {}) {
  if (!tweet || (!nested && !tweet.url)) throw new Error("Tweet embed needs a url");
  const handle = tweet.username ? `<span class="tweet-handle">@${escapeHtml(tweet.username)}</span>` : "";
  const name = `<span class="tweet-name">${escapeHtml(tweet.name || tweet.username || "Unknown")}</span>`;
  const date = readableDate(tweet.date);
  const meta = tweet.url
    ? `<p class="tweet-meta sans"><a class="tweet-link" href="${escapeHtml(tweet.url)}">${date ? `${date} · ` : ""}View on X</a></p>`
    : "";
  const quoted = tweet.quoted ? renderTweet(tweet.quoted, { nested: true }) : "";
  const cls = nested ? "tweet tweet-quoted" : "tweet";
  const cite = tweet.url ? ` cite="${escapeHtml(tweet.url)}"` : "";
  return [
    `<blockquote class="${cls}"${cite}>`,
    `<p class="tweet-author sans">${name} ${handle}</p>`,
    tweetText(tweet.text),
    tweetPhotos(tweet.photos),
    quoted,
    meta,
    `</blockquote>`,
  ]
    .filter(Boolean)
    .join("\n") + "\n";
}

function tweetEmbed(md) {
  const fallback = md.renderer.rules.fence;
  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const name = tokens[idx].info.trim().split(/\s+/)[0];
    if (name !== "tweet") return fallback(tokens, idx, options, env, self);
    let tweet;
    try {
      tweet = JSON.parse(tokens[idx].content);
    } catch (error) {
      throw new Error(`Invalid tweet block JSON: ${error.message}`);
    }
    return renderTweet(tweet);
  };
}

module.exports = { tweetEmbed, renderTweet, readableDate };
