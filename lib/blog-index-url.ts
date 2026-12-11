type BlogIndexParams = {
  category?: string;
  tag?: string;
  q?: string;
  page?: number;
};

export function buildBlogIndexHref(params: BlogIndexParams = {}) {
  const sp = new URLSearchParams();
  if (params.category) sp.set("category", params.category);
  if (params.tag) sp.set("tag", params.tag);
  const query = params.q?.trim();
  if (query) sp.set("q", query);
  if (params.page && params.page > 1) sp.set("page", String(params.page));
  const q = sp.toString();
  return q ? `/blog?${q}` : "/blog";
}

/** 標題／摘要／分類／標籤關鍵字比對（不分大小寫） */
export function matchesBlogQuery(
  post: {
    slug: string;
    frontmatter: {
      title: string;
      description: string;
      category?: string;
      tags?: string[];
    };
  },
  rawQuery: string,
) {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  const haystack = [
    post.slug,
    post.frontmatter.title,
    post.frontmatter.description,
    post.frontmatter.category ?? "",
    ...(post.frontmatter.tags ?? []),
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(q);
}
