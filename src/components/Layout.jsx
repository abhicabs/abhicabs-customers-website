import React, { useEffect } from "react";
import { Provider } from "react-redux";
import { store, rehydrateStore } from "../store/store";
import Header from "./Header";
import Footer from "./Footer";
import LinkDirectory from "./LinkDirectory";
import ToastStack from "./ToastStack";
import LoginPopup from "./LoginPopup";
import WhatsAppFloat from "./WhatsAppFloat";
import { usePageContext } from "vike-react/usePageContext";
import { PagesContext } from "../hooks/usePageContent";
import "../styles/global.css";
import { syncCanonicalTags } from "../lib/seo/canonical";

export default function Layout({ children }) {
  const pageCtx = usePageContext();
  const serverPages = pageCtx.data?.allPages ?? null;
  // Home page keeps its full original motion; every other page runs in performance mode.
  const isHome = ((pageCtx.urlPathname || "/").replace(/\/+$/, "") || "/") === "/";
  // CMS/admin screens are full-screen tools: no public link directory there.
  const isAdmin = (pageCtx.urlPathname || "").startsWith("/admin");
  // In-site navigation swaps pages without a reload, so <head> tags written on the first
  // load would go stale — re-point canonical / og:url / robots at the current page.
  useEffect(() => {
    syncCanonicalTags(pageCtx.urlPathname, { isErrorPage: Boolean(pageCtx.is404 || pageCtx.abortStatusCode) });
  }, [pageCtx.urlPathname, pageCtx.is404, pageCtx.abortStatusCode]);
  useEffect(() => {
    rehydrateStore();
  }, []);

  // Safety net for site images served from Cloudinary: if one fails to load (e.g. a new image was
  // deployed before `npm run images:upload` was run), show the same file from public/images instead
  // of a broken image. ".../image/upload/<transform>/abhicabs/places/x-600_webp" -> "/images/places/x-600.webp".
  // Only the site's own images (folder "abhicabs") — CMS uploads have no local copy. One retry per image.
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const RE = /res\.cloudinary\.com\/[^/]+\/image\/upload\/(?:[^/]*\/)*?abhicabs\/(.+)_([a-z0-9]+)(?:[?#].*)?$/i;
    const fallBack = (img) => {
      if (!(img instanceof HTMLImageElement) || img.dataset.localFallback) return;
      const m = (img.currentSrc || img.src || "").match(RE);
      if (!m) return;
      img.dataset.localFallback = "1";
      img.parentElement?.tagName === "PICTURE" && img.parentElement.querySelectorAll("source").forEach((s) => s.remove());
      img.removeAttribute("srcset"); // its other sizes point at Cloudinary too
      img.src = `/images/${m[1]}.${m[2]}`;
    };
    const onError = (e) => fallBack(e.target);
    window.addEventListener("error", onError, true); // image errors don't bubble — listen in the capture phase
    // images that already failed before this ran (e.g. in the first HTML, before the site's code loaded)
    document.querySelectorAll("img").forEach((img) => { if (img.complete && img.naturalWidth === 0) fallBack(img); });
    return () => window.removeEventListener("error", onError, true);
  }, []);

  // Arriving on a page from another page (a link, a redirect, or a fresh load of an address
  // with a #section) always shows it from the top, so the hero is never cut off. Links that end
  // in "#routes", "#booking", "#contact-form"… would otherwise make the browser jump past it.
  // Same-page "#…" links (no page change) and Back/Forward (which restore your position) are
  // left alone, and it stops at once if the visitor starts scrolling themselves.
  useEffect(() => {
    if (typeof window === "undefined" || pageCtx.isHistoryNavigation) return undefined;
    if (!window.location.hash) return undefined; // without a #section, arrival is already at the top
    let cancelled = false;
    const toTop = () => { if (!cancelled) window.scrollTo({ top: 0, left: 0, behavior: "instant" }); };
    const stop = () => { cancelled = true; };
    const opts = { passive: true, once: true };
    window.addEventListener("wheel", stop, opts);
    window.addEventListener("touchstart", stop, opts);
    window.addEventListener("keydown", stop, opts);
    toTop();
    const timers = [60, 250, 600, 1200].map((ms) => setTimeout(toTop, ms)); // outlast the browser's own late jump
    return () => {
      cancelled = true; timers.forEach(clearTimeout);
      window.removeEventListener("wheel", stop); window.removeEventListener("touchstart", stop); window.removeEventListener("keydown", stop);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageCtx.urlOriginal]);

  // Home page only: card spotlight + 3D tilt and button click ripple (original behaviour).
  useEffect(() => {
    if (!isHome || typeof window === "undefined") return;
    let raf = 0;
    const onMove = (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const card = e.target.closest?.(".ac-card");
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
        card.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width) - 0.5) * 8}deg`);
        card.style.setProperty("--rx", `${(0.5 - ((e.clientY - r.top) / r.height)) * 8}deg`);
      });
    };
    const onDown = (e) => {
      const btn = e.target.closest?.(".ac-btn");
      if (!btn || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const r = btn.getBoundingClientRect(), d = Math.max(r.width, r.height);
      const span = document.createElement("span");
      span.className = "ac-ripple";
      span.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      btn.appendChild(span);
      setTimeout(() => span.remove(), 700);
    };
    if (window.matchMedia("(hover: hover)").matches) document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    return () => { document.removeEventListener("pointermove", onMove); document.removeEventListener("pointerdown", onDown); cancelAnimationFrame(raf); };
  }, [isHome]);

  // Site-wide behaviour (kept light on purpose: no pointermove/scroll listeners).
  useEffect(() => {
    if (typeof window === "undefined") return;
    const canHover = window.matchMedia("(hover: hover)").matches;
    // FAQ <details> (city pages, services, fleet, CMS blocks): open on hover,
    // one at a time per section. Tap/click still works everywhere.
    let hoverT = 0;
    const onOver = (e) => {
      const d = e.target.closest?.("main details:not([data-no-hover])");
      if (e.relatedTarget && d && d.contains(e.relatedTarget)) return;
      clearTimeout(hoverT);
      if (!d || d.open) return;
      hoverT = setTimeout(() => {
        const scope = d.closest("section") || d.parentElement;
        scope?.querySelectorAll("details[open]:not([data-no-hover])").forEach((o) => { if (o !== d) o.open = false; });
        d.open = true;
      }, 160);
    };
    if (canHover) document.addEventListener("mouseover", onOver, { passive: true });

    // "Book" links/buttons point at #booking. Pages that don't carry a booking
    // form (services, fleet, blogs, legal…) send the visitor to the home form.
    const hasForm = () => !!document.getElementById("booking");
    const onClickBook = (e) => {
      const a = e.target.closest?.("a[href]");
      if (!a) return;
      const href = a.getAttribute("href");
      if ((href === "#booking" || href === `${window.location.pathname}#booking`) && !hasForm()) {
        e.preventDefault();
        window.location.href = "/#booking";
      }
    };
    const onHash = () => { if (window.location.hash === "#booking" && !hasForm()) window.location.href = "/#booking"; };
    document.addEventListener("click", onClickBook);
    window.addEventListener("hashchange", onHash);
    return () => { document.removeEventListener("mouseover", onOver); document.removeEventListener("click", onClickBook); window.removeEventListener("hashchange", onHash); clearTimeout(hoverT); };
  }, []);

  return (
    <Provider store={store}>
     <PagesContext.Provider value={serverPages}>
      {isHome && <div aria-hidden className="ac-progress" />}
      <div className="min-h-screen flex flex-col" data-perf={isHome ? "off" : "on"}>
        <Header />
        <main className="flex-1">
          {children}
        </main>
        {!isAdmin && <LinkDirectory />}
        <Footer />
      </div>
      <ToastStack />
      <LoginPopup />
      <WhatsAppFloat />
     </PagesContext.Provider>
    </Provider>
  );
}