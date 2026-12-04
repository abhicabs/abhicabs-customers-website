import React, { useEffect, useRef, useState } from "react";
import { X, Image as ImageIcon, AlignLeft, AlignCenter, AlignRight, Trash2, ChevronDown } from "lucide-react";

/**
 * Side panel for an image in the post body. It opens as soon as an image is uploaded or clicked,
 * so the details are always on screen — no scrolling past the article to find them.
 * Size is a width only: the height always follows the image's own shape, so nothing gets cropped.
 */
const COLUMN = 760; // width of the article column on the public page
const SIZES = [
  ["small", "Small", 320],
  ["medium", "Medium", 520],
  ["full", "Full width", 0],
];

export default function ImageDetailsPanel({ url, meta, setMeta, editing, onApply, onCancel, onRemove }) {
  const [showFile, setShowFile] = useState(false);
  const altRef = useRef(null);
  const set = (k) => (e) => setMeta((p) => ({ ...p, [k]: e.target.value }));

  const natW = Number(meta.naturalW) || 0;
  const natH = Number(meta.naturalH) || 0;
  const width = Number(meta.width) || 0; // 0 = full width
  const preset = !width ? "full" : (SIZES.find(([, , w]) => w && Math.abs(w - width) < 2)?.[0] || "custom");
  const pickSize = (w) => setMeta((p) => ({ ...p, width: w ? String(natW ? Math.min(w, natW) : w) : "", height: "" }));
  const shownPct = Math.min(100, Math.round(((width || COLUMN) / COLUMN) * 100));
  const align = meta.alignment || "center";
  const justify = align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center";

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);
  useEffect(() => { try { altRef.current?.focus({ preventScroll: true }); } catch (_) {} }, [url]);

  const field = "w-full px-3 py-2 text-[13px] rounded-lg border border-[#D1D5DB] bg-white focus:outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/10";
  const label = "block mb-1 text-[12px] font-bold text-[#374151]";
  const seg = (active) => (active ? { background: "#111", color: "#fff", borderColor: "#111" } : { background: "#fff", color: "#374151", borderColor: "#D1D5DB" });

  return (
    <aside role="dialog" aria-label={editing ? "Edit image" : "Image details"}
      className="fixed right-0 bottom-0 top-14 z-40 flex flex-col bg-white border-l border-[#E5E7EB]"
      style={{ width: "min(460px, 100vw)", boxShadow: "-16px 0 40px rgba(0,0,0,0.12)", animation: "cms-fade-in .18s ease-out both" }}>
      {/* header */}
      <div className="shrink-0 h-12 flex items-center gap-2 px-4 border-b border-[#E5E7EB]">
        <ImageIcon size={15} className="text-[#111]" />
        <span className="text-[14px] font-extrabold text-[#111827]">{editing ? "Edit image" : "Image details"}</span>
        <button type="button" onClick={onCancel} aria-label="Close" title="Close (Esc)"
          className="ml-auto w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] hover:bg-[#F3F4F6]"><X size={16} /></button>
      </div>

      {/* body */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-4">
        {/* How it sits in the post: the image at its real share of the column, with the chosen alignment */}
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3">
          <div className="text-[10.5px] font-black uppercase tracking-wider text-[#9CA3AF] mb-2">How it sits in the post</div>
          <div className="space-y-1.5 mb-2" aria-hidden>
            <div className="h-1.5 rounded bg-[#E5E7EB] w-full" /><div className="h-1.5 rounded bg-[#E5E7EB] w-4/5" />
          </div>
          <div className="flex" style={{ justifyContent: justify }}>
            <img src={url} alt="" className="block rounded-lg border border-[#E5E7EB] bg-white"
              style={{ width: shownPct + "%", height: "auto", transition: "width .2s" }} />
          </div>
          {meta.caption && <div className="mt-1 text-[11px] text-[#6B7280]" style={{ textAlign: align === "center" ? "center" : align }}>{meta.caption}</div>}
          <div className="space-y-1.5 mt-2" aria-hidden>
            <div className="h-1.5 rounded bg-[#E5E7EB] w-full" /><div className="h-1.5 rounded bg-[#E5E7EB] w-3/5" />
          </div>
          <p className="mt-2 text-[11px] text-[#6B7280]">The whole image is always shown — it is never cropped.{natW && natH ? ` Original ${natW} × ${natH}px.` : ""}</p>
        </div>

        {/* size */}
        <div>
          <span className={label}>Size</span>
          <div className="grid grid-cols-3 gap-2">
            {SIZES.map(([id, name, w]) => (
              <button key={id} type="button" onClick={() => pickSize(w)} aria-pressed={preset === id}
                className="py-2 rounded-lg text-[12.5px] font-bold border transition-colors" style={seg(preset === id)}>
                {name}<span className="block text-[10.5px] font-medium opacity-70">{w ? `${natW ? Math.min(w, natW) : w}px wide` : "fits the column"}</span>
              </button>
            ))}
          </div>
          <label className="mt-2 flex items-center gap-2 text-[12px] text-[#6B7280]">
            Custom width
            <input type="number" min={80} max={COLUMN} step={10} value={meta.width || ""} placeholder="auto"
              onChange={(e) => setMeta((p) => ({ ...p, width: e.target.value, height: "" }))}
              className="w-24 px-2 py-1 text-[12.5px] rounded-md border border-[#D1D5DB] focus:outline-none focus:border-[#111]" /> px
          </label>
        </div>

        {/* alignment */}
        <div>
          <span className={label}>Alignment</span>
          <div className="grid grid-cols-3 gap-2">
            {[["left", "Left", AlignLeft], ["center", "Center", AlignCenter], ["right", "Right", AlignRight]].map(([id, name, Icon]) => (
              <button key={id} type="button" onClick={() => setMeta((p) => ({ ...p, alignment: id }))} aria-pressed={align === id}
                className="flex items-center justify-center gap-1.5 py-2 rounded-lg text-[12.5px] font-bold border transition-colors" style={seg(align === id)}>
                <Icon size={14} /> {name}
              </button>
            ))}
          </div>
          {!width && <p className="mt-1.5 text-[11px] text-[#9CA3AF]">A full-width image fills the column, so alignment shows once you pick Small or Medium.</p>}
        </div>

        {/* SEO + text */}
        <label className="block">
          <span className={label}>Alt text <span className="font-medium text-[#9CA3AF]">(for SEO and screen readers)</span></span>
          <input ref={altRef} value={meta.alt} onChange={set("alt")} placeholder="e.g. Toyota Innova on the Bangalore–Mysore highway" className={field} />
          {!meta.alt && <span className="mt-1 block text-[11px] font-semibold text-[#B45309]">Add alt text — every image needs it.</span>}
        </label>
        <label className="block">
          <span className={label}>Caption <span className="font-medium text-[#9CA3AF]">(shown under the image)</span></span>
          <input value={meta.caption} onChange={set("caption")} placeholder="Optional" className={field} />
        </label>
        <label className="block">
          <span className={label}>Title <span className="font-medium text-[#9CA3AF]">(tooltip on hover)</span></span>
          <input value={meta.title} onChange={set("title")} placeholder="Optional" className={field} />
        </label>
        <label className="block">
          <span className={label}>YouTube video <span className="font-medium text-[#9CA3AF]">(optional — adds a play button)</span></span>
          <input value={meta.videoUrl} onChange={set("videoUrl")} placeholder="https://www.youtube.com/watch?v=…" className={field} />
        </label>

        {/* file info, folded away */}
        <div className="rounded-xl border border-[#E5E7EB]">
          <button type="button" onClick={() => setShowFile((v) => !v)} className="w-full flex items-center justify-between px-3 py-2.5 text-[12px] font-bold text-[#374151]">
            File information <ChevronDown size={14} className={`transition-transform ${showFile ? "rotate-180" : ""}`} />
          </button>
          {showFile && (
            <div className="px-3 pb-3 space-y-2">
              <div className="flex items-center gap-1.5">
                <input readOnly value={url || ""} onFocus={(e) => e.target.select()} className="flex-1 min-w-0 px-2 py-1 text-[11px] font-mono rounded border border-[#D1D5DB] bg-[#F9FAFB]" />
                <button type="button" onClick={() => { try { navigator.clipboard.writeText(url || ""); } catch (_) {} }} className="shrink-0 px-2 py-1 text-[11px] font-semibold rounded border border-[#D1D5DB] hover:bg-[#F3F4F6]">Copy</button>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px]">
                <label><span className="block text-[#9CA3AF] mb-0.5">Filename</span><input value={meta.filename || ""} onChange={set("filename")} className="w-full px-2 py-1 font-mono rounded border border-[#D1D5DB]" /></label>
                <label><span className="block text-[#9CA3AF] mb-0.5">Format</span><input value={meta.fileFormat || ""} onChange={set("fileFormat")} className="w-full px-2 py-1 font-mono rounded border border-[#D1D5DB]" /></label>
                <label><span className="block text-[#9CA3AF] mb-0.5">Size</span><input value={meta.fileSize || ""} onChange={set("fileSize")} className="w-full px-2 py-1 font-mono rounded border border-[#D1D5DB]" /></label>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* footer — always visible */}
      <div className="shrink-0 flex items-center gap-2 px-4 py-3 border-t border-[#E5E7EB] bg-[#FAFAFA]">
        {editing && (
          <button type="button" onClick={onRemove} className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#B91C1C] px-2.5 py-2 rounded-lg hover:bg-red-50">
            <Trash2 size={14} /> Remove
          </button>
        )}
        <button type="button" onClick={onCancel} className="wp-secondary ml-auto">Cancel</button>
        <button type="button" onClick={onApply} className="wp-primary flex items-center gap-1.5">
          <ImageIcon size={13} /> {editing ? "Update image" : "Insert into post"}
        </button>
      </div>
    </aside>
  );
}
