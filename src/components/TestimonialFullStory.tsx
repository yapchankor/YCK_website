import { SanityTestimonial } from "@/lib/sanity-testimonials";
import { PortableText } from "@portabletext/react";
import { CheckCircle2, MapPin, Activity, ShieldCheck, ArrowRight } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import Image from "next/image";
import { cleanTestimonialList } from "@/lib/testimonial-text";

interface TestimonialFullStoryProps {
  testimonial: SanityTestimonial;
}

export function TestimonialFullStory({ testimonial }: TestimonialFullStoryProps) {
  const { details, patientWords, relatedConditions, imageUrl, title } = testimonial;
  const before = cleanTestimonialList(testimonial.before);
  const treatment = cleanTestimonialList(testimonial.treatment);
  const outcome = cleanTestimonialList(testimonial.outcome);

  const tHero = useTranslations("Hero");
  const tw = useTranslations("WhatsApp");
  const hasPhases = (before && before.length > 0) || (treatment && treatment.length > 0) || (outcome && outcome.length > 0);

  return (
    <div className="max-w-4xl mx-auto space-y-16 py-12">
      {/* Patient Image and Header Info */}
      <div className="flex flex-col md:flex-row gap-12 items-start">
        {imageUrl && (
          <div className="w-full md:w-1/3 shrink-0">
            <div className="relative aspect-square rounded-[3rem] overflow-hidden border-8 border-white shadow-clinical">
              <Image src={imageUrl} alt={title} fill sizes="(min-width: 768px) 300px, 100vw" className="object-cover" />
            </div>
          </div>
        )}
        
        <div className={cn("grow space-y-8", !imageUrl && "w-full")}>
          <div className="grid grid-cols-2 gap-6 p-8 rounded-[2.5rem] bg-brand-teal/5 border border-brand-teal/10">
            {details?.conditionTag && (
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-brand-teal/60 font-bold">Condition</span>
                <p className="text-brand-teal font-bold">{details.conditionTag}</p>
              </div>
            )}
            {details?.caseType && (
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-brand-teal/60 font-bold">Type</span>
                <p className="text-brand-teal font-bold">{details.caseType}</p>
              </div>
            )}
            {details?.severity && (
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-brand-teal/60 font-bold">Severity</span>
                <p className="text-brand-teal font-bold">{details.severity}</p>
              </div>
            )}
            {details?.location && (
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-brand-teal/60 font-bold">Location</span>
                <p className="text-brand-teal font-bold">{details.location}</p>
              </div>
            )}
          </div>
          
          {!hasPhases && !patientWords && (
            <div className="p-8 rounded-[2.5rem] bg-brand-gold/5 border border-brand-gold/10 italic text-brand-teal/60">
              This recovery story is currently being updated with full clinical details. Please check back soon.
            </div>
          )}
        </div>
      </div>

      {/* Main Content Sections */}
      {hasPhases && (
        <div className="grid md:grid-cols-3 gap-12">
          {/* Before */}
          {before && before.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center space-x-3 text-brand-gold">
                <Activity className="w-5 h-5" />
                <h3 className="text-h4 uppercase text-sm tracking-widest font-bold">Before</h3>
              </div>
              <ul className="space-y-4">
                {before.map((item, i) => (
                  <li key={i} className="flex items-start space-x-3 text-body text-sm text-brand-teal-deep/80">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-gold shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Treatment */}
          {treatment && treatment.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center space-x-3 text-brand-teal">
                <ShieldCheck className="w-5 h-5" />
                <h3 className="text-h4 uppercase text-sm tracking-widest font-bold">Treatment</h3>
              </div>
              <ul className="space-y-4">
                {treatment.map((item, i) => (
                  <li key={i} className="flex items-start space-x-3 text-body text-sm text-brand-teal-deep/80">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-teal shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Outcome */}
          {outcome && outcome.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center space-x-3 text-green-600">
                <CheckCircle2 className="w-5 h-5" />
                <h3 className="text-h4 uppercase text-sm tracking-widest font-bold text-green-700">Outcome</h3>
              </div>
              <ul className="space-y-4">
                {outcome.map((item, i) => (
                  <li key={i} className="flex items-start space-x-3 text-body text-sm text-brand-teal-deep/80 font-medium">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Full Story Text */}
      {patientWords && (
        <div className="space-y-8 pt-12 border-t border-brand-teal/10">
          <h3 className="text-h3 text-brand-teal uppercase tracking-tight">Patient Words</h3>
          <div className="prose prose-teal max-w-none text-brand-teal-deep/90 leading-relaxed italic border-l-4 border-brand-gold pl-8 py-4">
            <PortableText value={patientWords} />
          </div>
        </div>
      )}

      {/* Related Conditions */}
      {relatedConditions && relatedConditions.length > 0 && (
        <div className="space-y-6 pt-12 border-t border-brand-teal/10">
          <h3 className="text-sm uppercase tracking-widest font-bold text-brand-teal/60">Related Conditions</h3>
          <div className="flex flex-wrap gap-3">
            {relatedConditions.map((cond, i) => (
              <span key={i} className="px-4 py-2 rounded-full bg-brand-bg border border-brand-teal/10 text-brand-teal text-sm font-medium">
                {cond}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* CTA */}
      <div className="pt-16 text-center">
        <Button asChild size="lg" className="bg-brand-teal hover:bg-brand-teal-deep text-white rounded-full px-12 py-8 text-lg h-auto shadow-xl">
          <a href={getWhatsAppUrl(tw("defaultMessage"))} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-3">
            <span>{tHero("primaryCTA")}</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </a>
        </Button>
      </div>
    </div>
  );
}

