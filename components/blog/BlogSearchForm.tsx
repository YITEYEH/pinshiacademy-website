import { Search } from "lucide-react";

type BlogSearchFormProps = {
  initialQuery?: string;
  category?: string;
  tag?: string;
  className?: string;
};

/** GET 表單：不需 JS，可與分類／標籤篩選並存 */
export function BlogSearchForm({
  initialQuery = "",
  category,
  tag,
  className,
}: BlogSearchFormProps) {
  return (
    <form
      action="/blog"
      method="get"
      role="search"
      className={className}
    >
      {category ? (
        <input type="hidden" name="category" value={category} />
      ) : null}
      {tag ? <input type="hidden" name="tag" value={tag} /> : null}
      <label htmlFor="blog-search-q" className="sr-only">
        搜尋文章
      </label>
      <div className="relative">
        <input
          id="blog-search-q"
          name="q"
          type="search"
          defaultValue={initialQuery}
          placeholder="搜尋文章"
          autoComplete="off"
          className="h-10 w-full rounded-lg border border-border bg-white py-2 pl-3 pr-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary"
        />
        <button
          type="submit"
          aria-label="搜尋"
          className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-[#f7f9f7] hover:text-foreground"
        >
          <Search className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </form>
  );
}
