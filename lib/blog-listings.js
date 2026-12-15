function slug(name) {
  return String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function pageUrl(baseUrl, pageNumber) {
  return pageNumber === 1 ? baseUrl : `${baseUrl}page/${pageNumber}/`;
}

function pageTitle(name, pageNumber) {
  return pageNumber === 1 ? name : `${name}, page ${pageNumber}`;
}

function paginate(group, pageSize) {
  const pageCount = Math.max(1, Math.ceil(group.posts.length / pageSize));
  const pages = [];
  for (let pageNumber = 1; pageNumber <= pageCount; pageNumber++) {
    pages.push({
      kind: group.kind,
      name: group.name,
      title: pageTitle(group.name, pageNumber),
      url: pageUrl(group.baseUrl, pageNumber),
      pageNumber,
      pageCount,
      newerUrl: pageNumber > 1 ? pageUrl(group.baseUrl, pageNumber - 1) : null,
      olderUrl: pageNumber < pageCount ? pageUrl(group.baseUrl, pageNumber + 1) : null,
      posts: group.posts.slice((pageNumber - 1) * pageSize, pageNumber * pageSize),
    });
  }
  return pages;
}

function groupBy(posts, kind, namesOf) {
  const groups = new Map();
  const slugOwners = new Map();
  for (const post of posts) {
    for (const name of namesOf(post)) {
      const key = slug(name);
      const owner = slugOwners.get(key);
      if (owner !== undefined && owner !== name) {
        throw new Error(`${kind} names "${owner}" and "${name}" both produce the slug "${key}"`);
      }
      slugOwners.set(key, name);
      if (!groups.has(name)) {
        groups.set(name, { kind, name, baseUrl: `/blog/${kind}/${key}/`, posts: [] });
      }
      groups.get(name).posts.push(post);
    }
  }
  return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name));
}

function postTypeOf(post) {
  const type = post.data && post.data.postType;
  if (!type) {
    const where = (post.inputPath || post.url || "a post").toString();
    throw new Error(`${where} has no postType`);
  }
  return [type];
}

function blogchainsOf(post) {
  return (post.data && post.data.blogchains) || [];
}

function buildListings(posts, { pageSize = 20 } = {}) {
  const groups = [
    { kind: "index", name: "Blog", baseUrl: "/blog/", posts },
    ...groupBy(posts, "type", postTypeOf),
    ...groupBy(posts, "blogchain", blogchainsOf),
  ];
  return groups.flatMap((group) => paginate(group, pageSize));
}

module.exports = { slug, buildListings };
