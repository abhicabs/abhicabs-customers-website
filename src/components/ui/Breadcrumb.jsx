import React from "react";

/**
 * items: [[label, href|null], …] — last item (href null) is the current page.
 * On phones the current page is left out (it is the heading right below), and the links keep their
 * 44px tap height with the text centred, so the "/" separators stay on the same line as the words.
 */
export default function Breadcrumb({ items, light = false, className = "" }) {
  return (
    <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-x-2 gap-y-0 text-[13.5px] mb-4 ${light ? "text-white/65" : "text-text-secondary"} ${className}`}>
      {items.map(([label, href], i) => {
        const current = !href;
        return (
          <React.Fragment key={label}>
            {i > 0 && <span aria-hidden className={`${current ? "hidden sm:inline" : ""} ${light ? "text-white/35" : ""}`}>/</span>}
            {href ? (
              <a href={href} className={`inline-flex items-center font-semibold ${light ? "hover:text-white" : "hover:text-[#E6AC00]"}`}>{label}</a>
            ) : (
              <span aria-current="page" className={`hidden sm:inline ${light ? "text-white font-semibold" : "font-semibold text-text"}`}>{label}</span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
