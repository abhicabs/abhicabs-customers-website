import React, { useState } from "react";
import { getTicketHtml, getReceiptHtml, getInvoiceHtml } from "../api/services/bookings";
import { printHtmlDocument } from "../lib/printDocument";
import { useToast } from "../hooks/useToast";

/**
 * "Your documents" — real documents from the backend, downloaded as PDF:
 *
 *   Ticket           the booking confirmation. Available as soon as the booking exists.
 *   Payment receipt  the payments the gateway confirmed. Shown once something is paid.
 *   Invoice          the tax invoice / bill. Issued by the backend when the trip completes.
 *
 * Nothing is generated in the browser: each button fetches the same document
 * the customer is emailed, so the download and the email can never differ.
 */
export default function BookingDocuments({ booking, compact = false }) {
  const toast = useToast();
  const [busy, setBusy] = useState(null);
  const id = booking?.id;
  if (!booking || !id) return null;

  const paid =
    Number(booking.amountPaid ?? booking.advancePaid ?? 0) > 0 ||
    /^(paid|partially paid)$/i.test(String(booking.paymentStatus || ""));
  const completed = String(booking.status || "").toUpperCase() === "COMPLETED";

  const docs = [
    { key: "ticket", label: "Download Ticket", hint: "Booking confirmation", fetch: getTicketHtml, fallbackName: `AbhiCabs-Booking-${booking.bookingId || ""}` },
    paid && { key: "receipt", label: "Download Payment Receipt", hint: "Payment received", fetch: getReceiptHtml, fallbackName: `AbhiCabs-Receipt-${booking.bookingId || ""}` },
    { key: "invoice", label: "Download Invoice", hint: completed ? "Tax invoice for the trip" : "Available after the trip", fetch: getInvoiceHtml, fallbackName: `AbhiCabs-Invoice-${booking.bookingId || ""}`, waiting: !completed },
  ].filter(Boolean);

  async function download(d) {
    if (d.waiting) {
      toast("The invoice is issued with the final fare once your trip is completed. You can download it here after the trip.", "info");
      return;
    }
    setBusy(d.key);
    try {
      const res = await d.fetch(id);
      if (!res?.html) throw Object.assign(new Error("EMPTY"), { code: "EMPTY" });
      printHtmlDocument(res.html, res.fileName || d.fallbackName);
    } catch (err) {
      const code = String(err?.code || "");
      const status = Number(err?.status || 0);
      if (code === "NO_PAYMENT") {
        toast("Your payment is still being confirmed. Please try again in a minute.", "info");
      } else if (code === "NO_INVOICE") {
        toast("The invoice will be available here once the trip is completed.", "info");
      } else if (status === 401 || status === 403 || status === 404) {
        toast("Sign in with the mobile number you booked with to download this document.", "info");
      } else {
        toast("Couldn't download the document right now. Please try again.", "error");
      }
    } finally {
      setBusy(null);
    }
  }

  return (
    <div style={{ marginTop: compact ? 16 : 22, paddingTop: compact ? 14 : 18, borderTop: "1px solid #EFEFEF" }}>
      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Your documents</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10 }}>
        {docs.map((d) => (
          <button
            key={d.key}
            type="button"
            onClick={() => download(d)}
            disabled={busy === d.key}
            className="hover:!bg-[#FFF8E1]"
            style={{
              display: "flex", alignItems: "center", gap: 10, textAlign: "left",
              padding: "12px 14px", borderRadius: 12, cursor: busy === d.key ? "wait" : "pointer",
              border: `1.5px solid ${d.waiting ? "#E5E5E5" : "#111"}`, background: "#fff",
              color: d.waiting ? "#999" : "#111", opacity: busy && busy !== d.key ? 0.6 : 1,
            }}
          >
            <span aria-hidden style={{ flex: "none", width: 32, height: 32, borderRadius: 9, background: d.waiting ? "#F3F3F3" : "#FFD54F", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {busy === d.key ? (
                <svg width="16" height="16" viewBox="0 0 24 24" style={{ animation: "spin 1s linear infinite" }}><circle cx="12" cy="12" r="9" stroke="#111" strokeWidth="2.5" fill="none" strokeDasharray="40 20" /></svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={d.waiting ? "#999" : "#111"} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v11" /><path d="M7 10l5 5 5-5" /><path d="M5 20h14" /></svg>
              )}
            </span>
            <span style={{ minWidth: 0 }}>
              <span style={{ display: "block", fontWeight: 700, fontSize: 13.5 }}>{busy === d.key ? "Preparing…" : d.label}</span>
              <span style={{ display: "block", fontSize: 11.5, color: d.waiting ? "#aaa" : "#777", marginTop: 1 }}>{d.hint}</span>
            </span>
          </button>
        ))}
      </div>
      <p style={{ margin: "8px 0 0", fontSize: 11.5, color: "#888" }}>Opens your browser's print window — choose “Save as PDF” to download.</p>
      <style>{"@keyframes spin{to{transform:rotate(360deg)}}"}</style>
    </div>
  );
}
