import React from "react";
import { cldOptimize } from "../../utils/cloudinaryUrl";
import { cardImageOf, titleOf } from "../../lib/blog";

/**
 * Article image for cards: Cloudinary-optimised, lazy unless `priority`, always has alt text.
 * The WHOLE image is always shown — blog banners have text, logos and phone numbers right up to
 * their edges, so cropping them to fit a card cuts words off. When the card is a different shape
 * from the image, the spare space is filled with a soft, blurred copy of the same picture.
 * `className` sizes the box exactly as before (w-full aspect-[…], absolute inset-0, h-full …).
 */
export default function BlogImage({ blog, width = 800, priority = false, className = "", alt }) {
  const src = cardImageOf(blog);
  if (!src) return <div aria-hidden className={`bg-[#FFFBEA] ${className}`} />;
  const url = cldOptimize(src, { width });
  const positioned = /(^|\s)(absolute|fixed)(\s|$)/.test(className);
  return (
    <span className={`${className} ${positioned ? "" : "relative"} block overflow-hidden bg-[#1a1a1a]`}>
      <img src={cldOptimize(src, { width: 64 })} alt="" aria-hidden loading="lazy" decoding="async"
        className="absolute inset-0 w-full h-full object-cover scale-125 blur-xl opacity-70" />
      <img
        src={url} alt={alt ?? (blog.imageAlt || titleOf(blog))}
        loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async"
        width={width} className="absolute inset-0 w-full h-full object-contain"
      />
    </span>
  );
}
