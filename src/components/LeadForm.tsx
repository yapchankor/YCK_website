"use client";

import { useTranslations } from "next-intl";
import { useState, useEffect, useId, useRef } from "react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

// Update this with your Formspree ID
const FORMSPREE_ID = "xdaywjpy";

const inputClass =
  "w-full bg-brand-bg/30 border border-brand-teal/10 rounded-xl px-4 py-3.5 text-brand-teal-deep focus:outline-none focus:ring-2 focus:ring-brand-teal/10 focus:border-brand-teal transition-all text-sm";
const labelClass =
  "block text-xs font-bold uppercase tracking-wider text-brand-teal-deep/80 mb-1.5 ml-1";
const sectionHeadingClass =
  "text-xs font-black uppercase tracking-[0.2em] text-brand-teal mb-4 border-b border-brand-teal/5 pb-2";

/** Local calendar date as YYYY-MM-DD (the value format of <input type="date">). */
function toIsoDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function LeadForm({ className }: { className?: string }) {
  const t = useTranslations("LandingPage.form");
  const [state, setState] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [hasStarted, setHasStarted] = useState(false);
  const [utmParams, setUtmParams] = useState({ campaign: "", source: "", medium: "" });
  const [minDate, setMinDate] = useState<string | undefined>(undefined);
  const successRef = useRef<HTMLHeadingElement>(null);

  // Unique per instance: landing pages render this form twice (page + slide-out panel).
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;

  useEffect(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      setUtmParams({
        campaign: searchParams.get("utm_campaign") || "",
        source: searchParams.get("utm_source") || "",
        medium: searchParams.get("utm_medium") || "",
      });
    } catch (e) {
      // Ignore
    }
    // Set on the client only, so server and client HTML match.
    setMinDate(toIsoDate(new Date()));
  }, []);

  // Move focus to the confirmation so keyboard and screen-reader users know it worked.
  useEffect(() => {
    if (state === "success") successRef.current?.focus();
  }, [state]);

  const handleFormStart = () => {
    if (!hasStarted) {
      const dataLayer = (window as any).dataLayer || [];
      dataLayer.push({
        event: "form_start",
        form_name: "lead_form"
      });
      setHasStarted(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setState("submitting");

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    // The date picker yields YYYY-MM-DD; keep sending DD/MM/YYYY as before.
    const preferred = String(data["Preferred Date"] || "");
    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(preferred);
    if (isoMatch) {
      data["Preferred Date"] = `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
    }

    // Add submission date in DD-MM-YYYY format
    const now = new Date();
    data["Submission Date"] = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${now.getFullYear()}`;

    try {
      const response = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        // Fire GTM event for tracking conversions without redirect
        const dataLayer = (window as any).dataLayer || [];
        dataLayer.push({
          event: "form_submission_success",
          form_name: "lead_form",
          branch: data["Branch"],
          lead_source: data["Lead Source"]
        });

        // Explicitly fire Meta Pixel Lead event
        if (typeof window !== 'undefined' && (window as any).fbq) {
          (window as any).fbq('track', 'Lead');
        }

        setState("success");
      } else {
        setState("error");
      }
    } catch (err) {
      setState("error");
    }
  };

  if (state === "success") {
    return (
      <div className={cn("bg-white p-8 rounded-2xl shadow-clinical text-center py-20", className)} role="status">
        <div className="w-16 h-16 bg-brand-teal/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-brand-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 ref={successRef} tabIndex={-1} className="text-2xl font-bold text-brand-teal-deep mb-2 focus:outline-none">
          {t("success")}
        </h3>
      </div>
    );
  }

  return (
    <div className={cn("bg-white p-8 rounded-2xl shadow-clinical border border-brand-teal/5", className)}>
      <h3 className="text-2xl font-bold text-brand-teal-deep mb-2">{t("title")}</h3>
      <p className="text-brand-teal-deep/80 text-sm mb-8">{t("subtitle")}</p>

      <form
        onSubmit={handleSubmit}
        onFocus={handleFormStart}
        aria-describedby={state === "error" ? id("error") : undefined}
        className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5"
      >
        {/* Anti-spam honeypot: hidden from users, keyboard, autofill and screen readers */}
        <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: "none" }} />

        {/* Internal Tagging */}
        <input type="hidden" name="Lead Source" value="Google Ads" />
        <input type="hidden" name="UTM Campaign" value={utmParams.campaign} />
        <input type="hidden" name="UTM Source" value={utmParams.source} />
        <input type="hidden" name="UTM Medium" value={utmParams.medium} />

        {/* Contact Details */}
        <div className="md:col-span-2">
          <h4 className={sectionHeadingClass}>{t("sectionContact")}</h4>
        </div>

        <div>
          <label htmlFor={id("name")} className={labelClass}>
            {t("name")}
          </label>
          <input
            type="text"
            id={id("name")}
            name="Full Name"
            required
            autoComplete="name"
            enterKeyHint="next"
            placeholder="Michael Chen"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={id("email")} className={labelClass}>
            {t("email")}
          </label>
          <input
            type="email"
            id={id("email")}
            name="Email"
            required
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            placeholder={t("emailPlaceholder")}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={id("phone")} className={labelClass}>
            {t("phone")}
          </label>
          <input
            type="tel"
            id={id("phone")}
            name="Phone"
            required
            autoComplete="tel"
            enterKeyHint="next"
            placeholder="+60..."
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={id("contact_method")} className={labelClass}>
            {t("contactMethod.label")}
          </label>
          <select
            id={id("contact_method")}
            name="Contact Method"
            required
            className={cn(inputClass, "appearance-none")}
          >
            <option value="whatsapp">{t("contactMethod.whatsapp")}</option>
            <option value="Email">{t("contactMethod.email")}</option>
            <option value="call">{t("contactMethod.call")}</option>
          </select>
        </div>

        {/* Appointment Details */}
        <div className="md:col-span-2 mt-4">
          <h4 className={sectionHeadingClass}>{t("sectionAppointment")}</h4>
        </div>

        <div>
          <label htmlFor={id("preferred_date")} className={labelClass}>
            {t("preferredDate")}
          </label>
          <input
            type="date"
            id={id("preferred_date")}
            name="Preferred Date"
            required
            min={minDate}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={id("preferred_time")} className={labelClass}>
            {t("preferredTime.label")}
          </label>
          <select
            id={id("preferred_time")}
            name="Preferred Time"
            required
            className={cn(inputClass, "appearance-none")}
          >
            <option value="morning_session_(9.00_am-12.00_pm)">{t("preferredTime.morning")}</option>
            <option value="early_afternoon_session_(12.00-3.00_pm)">{t("preferredTime.afternoon")}</option>
            <option value="night_session_(6.00-9.00_pm)">{t("preferredTime.night")}</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor={id("branch")} className={labelClass}>
            {t("branch.label")}
          </label>
          <select
            id={id("branch")}
            name="Branch"
            required
            className={cn(inputClass, "appearance-none")}
          >
            <option value="yck_hq_old_klang_road">{t("branch.okr")}</option>
            <option value="yck_ampang">{t("branch.ampang")}</option>
            <option value="yck_subang_jaya">{t("branch.subang")}</option>
            <option value="yck_shah_alam">{t("branch.shahalam")}</option>
          </select>
        </div>

        {/* Additional Info */}
        <div className="md:col-span-2 mt-4">
          <h4 className={sectionHeadingClass}>{t("sectionAdditional")}</h4>
        </div>

        <div>
          <label htmlFor={id("physical_issue")} className={labelClass}>
            {t("physicalIssue")}
          </label>
          <input
            type="text"
            id={id("physical_issue")}
            name="Physical Issue"
            required
            enterKeyHint="next"
            placeholder="Shoulder Ache"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={id("pain_duration")} className={labelClass}>
            {t("painDuration")}
          </label>
          <input
            type="text"
            id={id("pain_duration")}
            name="Pain Duration"
            required
            enterKeyHint="done"
            placeholder="3 months"
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2 mt-6">
          <Button
            type="submit"
            disabled={state === "submitting"}
            className="w-full py-7 text-label bg-brand-gold text-brand-teal-deep hover:bg-brand-gold-dark rounded-xl shadow-clinical-hover transition-all"
          >
            {state === "submitting" ? (
              <div className="flex items-center gap-2">
                <Loader2 className="animate-spin h-4 w-4" aria-hidden="true" />
                {t("submitting")}
              </div>
            ) : (
              t("submit")
            )}
          </Button>

          {/* Always rendered so screen readers announce the message when it appears */}
          <p id={id("error")} role="alert" className="text-red-700 text-sm font-semibold text-center mt-4 empty:hidden">
            {state === "error" ? t("error") : ""}
          </p>
        </div>
      </form>
    </div>
  );
}
