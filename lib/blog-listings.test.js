const test = require("node:test");
const assert = require("node:assert");
const { slug, buildListings } = require("./blog-listings");

function post(n, postType = "articles", blogchains = []) {
  return { url: `/blog/post-${n}/`, data: { postType, blogchains } };
}

function posts(count, postType, blogchains) {
  return Array.from({ length: count }, (_, i) => post(i, postType, blogchains));
}

function pagesOf(listings, kind, name) {
  return listings.filter((l) => l.kind === kind && (name === undefined || l.name === name));
}

test("slug lowercases and hyphenates spaces", () => {
  assert.strictEqual(slug("at the edges"), "at-the-edges");
  assert.strictEqual(slug("Prompt Protocols"), "prompt-protocols");
});

test("slug trims leading and trailing punctuation", () => {
  assert.strictEqual(slug("  -Edge of Uncertainty!? "), "edge-of-uncertainty");
});

test("slug collapses repeated separators", () => {
  assert.strictEqual(slug("Career -- Ownership & / Agency"), "career-ownership-agency");
});

test("78 posts split into four index pages of 20, 20, 20 and 18", () => {
  const index = pagesOf(buildListings(posts(78)), "index");
  assert.deepStrictEqual(index.map((p) => p.url), ["/blog/", "/blog/page/2/", "/blog/page/3/", "/blog/page/4/"]);
  assert.deepStrictEqual(index.map((p) => p.posts.length), [20, 20, 20, 18]);
  assert.deepStrictEqual(index.map((p) => p.pageCount), [4, 4, 4, 4]);
});

test("index pages link newer and older pages", () => {
  const index = pagesOf(buildListings(posts(78)), "index");
  assert.deepStrictEqual(index.map((p) => [p.newerUrl, p.olderUrl]), [
    [null, "/blog/page/2/"],
    ["/blog/", "/blog/page/3/"],
    ["/blog/page/2/", "/blog/page/4/"],
    ["/blog/page/3/", null],
  ]);
});

test("index page titles carry the page number after page one", () => {
  const index = pagesOf(buildListings(posts(78)), "index");
  assert.deepStrictEqual(index.map((p) => p.title), ["Blog", "Blog, page 2", "Blog, page 3", "Blog, page 4"]);
});

test("every post appears exactly once across index pages, in input order", () => {
  const input = posts(78);
  const listed = pagesOf(buildListings(input), "index").flatMap((p) => p.posts);
  assert.deepStrictEqual(listed, input);
});

test("exactly 20 posts make one page with no older link", () => {
  const index = pagesOf(buildListings(posts(20)), "index");
  assert.strictEqual(index.length, 1);
  assert.strictEqual(index[0].olderUrl, null);
  assert.strictEqual(index[0].newerUrl, null);
  assert.strictEqual(index[0].pageCount, 1);
});

test("40 articles paginate into two type pages", () => {
  const type = pagesOf(buildListings(posts(40, "articles")), "type", "articles");
  assert.deepStrictEqual(type.map((p) => p.url), ["/blog/type/articles/", "/blog/type/articles/page/2/"]);
  assert.deepStrictEqual(type.map((p) => p.posts.length), [20, 20]);
  assert.deepStrictEqual(type.map((p) => p.title), ["articles", "articles, page 2"]);
});

test("type pages hold only their own type", () => {
  const input = [post(1, "articles"), post(2, "at the edges"), post(3, "articles")];
  const listings = buildListings(input);
  assert.deepStrictEqual(pagesOf(listings, "type", "articles")[0].posts, [input[0], input[2]]);
  assert.deepStrictEqual(pagesOf(listings, "type", "at the edges")[0].url, "/blog/type/at-the-edges/");
});

test("a post in two blogchains appears on both", () => {
  const both = post(1, "articles", ["Prompt Protocols", "Career Ownership"]);
  const listings = buildListings([both]);
  assert.deepStrictEqual(pagesOf(listings, "blogchain", "Prompt Protocols")[0].posts, [both]);
  assert.deepStrictEqual(pagesOf(listings, "blogchain", "Career Ownership")[0].posts, [both]);
  assert.strictEqual(pagesOf(listings, "blogchain", "Prompt Protocols")[0].url, "/blog/blogchain/prompt-protocols/");
});

test("a post with no blogchains joins no blogchain group", () => {
  const listings = buildListings([post(1, "articles", [])]);
  assert.strictEqual(pagesOf(listings, "blogchain").length, 0);
});

test("groups are ordered index, types, blogchains, and by name within a kind", () => {
  const input = [post(1, "product thinking", ["Prompt Protocols"]), post(2, "articles", ["Career Ownership"])];
  const order = buildListings(input).map((l) => `${l.kind}:${l.name}`);
  assert.deepStrictEqual(order, [
    "index:Blog",
    "type:articles",
    "type:product thinking",
    "blogchain:Career Ownership",
    "blogchain:Prompt Protocols",
  ]);
});

test("colliding blogchain slugs throw an error naming both", () => {
  const input = [post(1, "articles", ["Career Ownership"]), post(2, "articles", ["career-ownership"])];
  assert.throws(() => buildListings(input), /"Career Ownership" and "career-ownership"/);
});

test("colliding type slugs throw an error naming both", () => {
  const input = [post(1, "at the edges"), post(2, "At The Edges")];
  assert.throws(() => buildListings(input), /"at the edges" and "At The Edges"/);
});

test("a post with no postType throws", () => {
  assert.throws(() => buildListings([{ inputPath: "./blog/broken.md", data: { blogchains: [] } }]), /broken\.md has no postType/);
});
