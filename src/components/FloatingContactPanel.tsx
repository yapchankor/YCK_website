"use client";

import { useState, useEffect, useRef, useId } from "react";
import { useTranslations } from "next-intl";
import { X, Phone, Mail } from "lucide-react";
import { LeadForm } from "./LeadForm";

const DEFAULT_CALL_NUMBER = "+601137689979";

export function FloatingContactPanel({ whatsappNumber }: { whatsappNumber?: string }) {
  const t = useTranslations("LandingPage.floatingPanel");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [showWhatsAppTag, setShowWhatsAppTag] = useState(true);

  // The native modal <dialog> gives us Esc / back-gesture close, focus
  // containment, an inert page behind it and focus return to the opener.
  // `closedby="any"` adds click-outside-to-close; Safari lacks it, so we
  // polyfill only that part (pointer press AND release outside the panel).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) => { pressedOutside = isOutside(e); };
    const onUp = (e: PointerEvent) => { if (pressedOutside && isOutside(e)) dialog.close(); };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  // Periodically show the WhatsApp tag
  useEffect(() => {
    const interval = setInterval(() => {
      setShowWhatsAppTag(true);
    }, 15000); // reappear every 15 seconds
    return () => clearInterval(interval);
  }, []);

  // Auto-hide the WhatsApp tag after 5 seconds
  useEffect(() => {
    if (showWhatsAppTag) {
      const timeout = setTimeout(() => {
        setShowWhatsAppTag(false);
      }, 5000);
      return () => clearTimeout(timeout);
    }
  }, [showWhatsAppTag]);

  const callNumber = whatsappNumber ? `+${whatsappNumber.replace(/\+/g, '')}` : DEFAULT_CALL_NUMBER;

  return (
    <>
      {/* ===== Right-edge floating buttons ===== */}
      <div className="fixed right-0 top-1/2 -translate-y-1/2 z-90 flex flex-col items-end gap-3">
        {/* Contact Us Sidebar Tab */}
        <button
          type="button"
          onClick={() => dialogRef.current?.showModal()}
          className="group flex flex-col items-center gap-2 bg-brand-teal hover:bg-brand-teal-deep text-white px-2 py-5 rounded-l-xl shadow-2xl transition-all duration-300 hover:px-3"
          aria-label={t("contactTab")}
        >
          <span className="text-[10px] font-bold uppercase tracking-widest writing-vertical">
            {t("contactTab")}
          </span>
          <Mail className="w-4 h-4" />
        </button>

        {/* Phone Call Button */}
        <a
          href={`tel:${callNumber}`}
          onClick={() => {
            const dataLayer = (window as any).dataLayer || [];
            dataLayer.push({
              event: "phone_call_click",
              phone_number: callNumber
            });
          }}
          className="group relative flex items-center justify-center w-12 h-12 bg-white border border-brand-teal/20 rounded-l-xl shadow-xl hover:bg-brand-teal hover:text-white text-brand-teal transition-all duration-300"
          aria-label={t("callTooltip")}
        >
          <Phone className="w-5 h-5" />
          {/* Tooltip */}
          <span className="absolute right-full mr-3 bg-brand-teal-deep text-white text-[10px] font-bold uppercase tracking-wider px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            {t("callTooltip")}
          </span>
        </a>
      </div>

      {/* ===== WhatsApp Encouragement Tag ===== */}
      {showWhatsAppTag && (
        <div className="fixed bottom-7 right-24 lg:bottom-11 lg:right-28 z-90 animate-in fade-in slide-in-from-right-4 duration-500">
          <button
            onClick={() => setShowWhatsAppTag(false)}
            className="relative bg-white border border-brand-teal/10 shadow-clinical rounded-xl px-4 py-2.5 flex items-center gap-2 group hover:shadow-lg transition-shadow"
          >
            <span className="text-xs font-bold text-brand-teal-deep">
              {t("whatsappTag")}
            </span>
            {/* Speech bubble tail pointing right */}
            <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-8 border-l-white" />
            <div className="absolute -right-2.25 top-1/2 -translate-y-1/2 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-8 border-l-brand-teal/10" style={{ transform: 'translateY(-50%) translateX(1px)' }} />
          </button>
        </div>
      )}

      {/* ===== Slide-out Form Panel (native modal dialog) ===== */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-0 ml-auto h-dvh max-h-dvh w-full max-w-full sm:w-120 md:w-135 p-0 bg-brand-bg text-brand-teal-deep shadow-2xl overscroll-contain open:flex open:flex-col backdrop:bg-black/50 backdrop:overflow-hidden backdrop:overscroll-contain"
      >
        {/* Panel Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-brand-teal/10 bg-white shrink-0">
          <h1 id={titleId} className="text-xl font-bold text-brand-teal-deep flex items-center gap-3">
            <span className="w-8 h-8 bg-brand-teal/10 rounded-lg flex items-center justify-center" aria-hidden="true">
              <Mail className="w-4 h-4 text-brand-teal" />
            </span>
            {t("formTitle")}
          </h1>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="w-10 h-10 rounded-xl bg-brand-bg hover:bg-red-50 flex items-center justify-center transition-colors group"
            aria-label={t("closeForm")}
          >
            <X className="w-5 h-5 text-brand-teal-deep/60 group-hover:text-red-600 transition-colors" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Form Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-8">
          <LeadForm />
        </div>
      </dialog>

      {/* CSS for vertical text */}
      <style jsx>{`
        .writing-vertical {
          writing-mode: vertical-rl;
          text-orientation: mixed;
        }
      `}</style>
    </>
  );
}
