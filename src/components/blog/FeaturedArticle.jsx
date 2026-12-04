import React from "react";
import { ArrowRight } from "lucide-react";
import BlogImage from "./BlogImage";
import ArticleMeta, { CategoryTag } from "./ArticleMeta";
import { blogUrl, titleOf } from "../../lib/blog";

/**
 * Featured Story: headline and summary on a dark panel, the image beside it (below it on phones).
 * The text never sits on top of the image, so blog banners that already have words painted in
 * stay readable and nothing clashes.
 */
export default function FeaturedArticle({ blog }) {
  if (!blog) return null;
  const url = blogUrl(blog);
  return (
    <section id="featured" aria-labelledby="featured-title" className="bg-white pt-12 md:pt-16 scroll-mt-28">
      <div className="max-w-[1264px] mx-auto px-5 sm:px-6">
        <h2 id="featured-title" className="flex items-center gap-2.5 mb-5 text-[12px] font-black uppercase tracking-[0.2em] text-text-secondary"><span aria-hidden className="h-[3px] w-8 bg-primary rounded-full" />Featured Story</h2>
        <article className="group relative overflow-hidden rounded-[28px] bg-[#111] isolate grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <a href={url} aria-label={titleOf(blog)} tabIndex={-1} className="block lg:order-2 overflow-hidden bg-[#1a1a1a]">
            <BlogImage blog={blog} width={1400} priority className="w-full h-full aspect-[16/9] lg:aspect-auto lg:min-h-[420px] object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03] motion-reduce:transition-none" />
          </a>
          <div className="lg:order-1 flex flex-col items-start justify-center p-6 sm:p-10 lg:p-12 text-white">
            <CategoryTag blog={blog} href={`/blogs?category=${encodeURIComponent((blog.category || "").toLowerCase().replace(/\s+/g, "-"))}`} />
            <h3 className="mt-4 text-[26px] sm:text-[34px] lg:text-[38px] xl:text-[42px] font-black leading-[1.06] tracking-[-0.03em] [text-wrap:balance]">
              <a href={url} className="hover:text-primary transition-colors">{titleOf(blog)}</a>
            </h3>
            {blog.description && <p className="mt-4 text-[15px] md:text-[16px] text-white/75 leading-relaxed line-clamp-3">{blog.description}</p>}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              {url && (
              <a href={url} className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-primary text-[#111] font-bold text-[15px] hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Read Full Article <ArrowRight size={16} aria-hidden /></a>
              )}
              <ArticleMeta blog={blog} light />
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
