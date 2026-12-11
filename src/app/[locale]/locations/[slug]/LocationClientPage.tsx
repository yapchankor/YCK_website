"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, Clock, ArrowLeft, ExternalLink, Navigation, Map as MapIcon, ShieldCheck } from "lucide-react";
import { Link } from "@/i18n/routing";
import { motion } from "framer-motion";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import type { SanityPhysio } from "@/lib/sanity-queries";
import { stripQuotes } from "@/lib/testimonial-text";

// Clinician data is now entirely managed via Sanity CMS

export default function LocationClientPage({ branchId, sanityPhysios = [] }: { branchId: string; sanityPhysios?: SanityPhysio[] }) {
  const t = useTranslations("Branches");
  const navT = useTranslations("Navigation");
  const tw = useTranslations("WhatsApp");
  const tp = useTranslations("LocationPage");
  
  // Try to get branch data
  let branchName = "";
  let branchAddress = "";
  let branchPhone = "";
  let branchHours = "";
  let wazeUrl = "";
  let googleMapsUrl = "";

  try {
    branchName = t(`${branchId}.name`);
    branchAddress = t(`${branchId}.address`);
    branchPhone = t(`${branchId}.phone`);
    branchHours = t(`${branchId}.hoursLines`);
    wazeUrl = t(`${branchId}.wazeUrl`);
    googleMapsUrl = t(`${branchId}.googleMapsUrl`);
    
  } catch {
    return (
      <div className="min-h-screen flex flex-col bg-brand-bg items-center justify-center p-10">
        <h1 className="text-4xl font-bold text-brand-teal-deep mb-6">{tp("notFound")}</h1>
        <Link href="/" className="text-brand-teal font-bold hover:underline">{tp("returnHome")}</Link>
      </div>
    );
  }

  // Filter Sanity physios for this branch
  const sanityBranchPhysios = sanityPhysios.filter(p => p.branch === branchId);
  const physios = sanityBranchPhysios;

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg">
      <Header />
      
      <main className="grow">
        {/* Hero Section */}
        <section className="relative pt-24 pb-20 lg:pb-32 overflow-hidden bg-brand-teal-deep text-white">
          <div className="container mx-auto px-6 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-left"
            >
              <Link href="/#branches" className="inline-flex items-center space-x-2 text-brand-gold hover:text-white transition-colors mb-8 group">
                <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                <span className="text-label">{tp("backToLocations")}</span>
              </Link>
              <h1 className="text-display text-4xl lg:text-7xl mb-6 drop-shadow-lg text-left">
                YAPCHANKOR <span className="text-brand-gold">{branchName}</span>
              </h1>
              <p className="text-label text-xl lg:text-2xl text-white/80 max-w-3xl leading-relaxed text-left">
                {tp("tagline")}
              </p>
            </motion.div>
          </div>
        </section>

        {/* Info Section */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-6">
            <div className="grid lg:grid-cols-3 gap-12 items-start">
              <div className="lg:col-span-2 space-y-12">
                <div>
                  <h2 className="text-h3 text-brand-teal-deep mb-8">{tp("locationDetails")}</h2>
                  <div className="grid md:grid-cols-2 gap-10">
                    <div className="space-y-6">
                      <div className="flex items-start space-x-4">
                        <MapPin className="w-6 h-6 text-brand-gold shrink-0 mt-1" />
                        <div>
                          <p className="text-label text-brand-teal-deep/60 mb-2">{tp("address")}</p>
                          <p className="text-body-lg text-brand-teal-deep">{branchAddress}</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-4">
                        <Phone className="w-6 h-6 text-brand-gold shrink-0 mt-1" />
                        <div>
                          <p className="text-label text-brand-teal-deep/60 mb-2">{tp("phone")}</p>
                          <p className="text-body-lg text-brand-teal-deep">{branchPhone}</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-6">
                      <div className="flex items-start space-x-4">
                        <Clock className="w-6 h-6 text-brand-gold shrink-0 mt-1" />
                        <div>
                          <p className="text-label text-brand-teal-deep/60 mb-2">{tp("hours")}</p>
                          <p className="text-body-lg text-brand-teal-deep whitespace-pre-wrap">{branchHours}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-8 border-t border-brand-teal/10">
                  <p className="text-label text-brand-teal-deep/60 mb-6">{tp("navigation")}</p>
                  <div className="flex flex-wrap gap-4">
                    <a 
                      href={wazeUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-3 bg-brand-bg hover:bg-brand-teal/5 px-8 py-4 rounded-2xl border border-brand-teal/10 transition-all font-bold text-brand-teal-deep group"
                    >
                      <Navigation className="w-5 h-5 text-brand-teal/40 group-hover:text-brand-teal transition-colors" />
                      <span className="whitespace-nowrap">{tp("openWaze")}</span>
                      <ExternalLink className="w-4 h-4 text-brand-gold" />
                    </a>
                    <a 
                      href={googleMapsUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-3 bg-brand-bg hover:bg-brand-teal/5 px-8 py-4 rounded-2xl border border-brand-teal/10 transition-all font-bold text-brand-teal-deep group"
                    >
                      <MapIcon className="w-5 h-5 text-brand-teal/40 group-hover:text-brand-teal transition-colors" />
                      <span className="whitespace-nowrap">{tp("googleMaps")}</span>
                      <ExternalLink className="text-brand-gold group-hover:translate-x-1 transition-transform" />
                    </a>
                  </div>
                </div>
              </div>

              <aside className="lg:col-span-1">
                <div className="bg-brand-teal/5 rounded-3xl p-8 sticky top-24">
                  <h3 className="text-h4 text-brand-teal-deep mb-6">{tp("bookTitle")}</h3>
                  <p className="text-body text-brand-teal-deep/70 mb-8">{tp("bookText", { branch: branchName })}</p>
                  <Button asChild className="w-full bg-brand-teal hover:bg-brand-teal-deep text-white h-14 rounded-xl text-label shadow-clinical hover:shadow-clinical-hover transition-all">
                    <a href={getWhatsAppUrl(tw("branchMessage", { branch: branchName }))} target="_blank" rel="noopener noreferrer">
                      {navT("bookAssessment")}
                    </a>
                  </Button>
                  <div className="mt-8 pt-8 border-t border-brand-teal/10 flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-full bg-brand-gold/10 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-6 h-6 text-brand-gold" />
                    </div>
                    <p className="text-label text-[10px] text-brand-teal-deep/60">{tp("trustLine")}</p>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* Clinicians Section */}
        {physios.length > 0 && (
          <section className="py-24 bg-brand-bg relative overflow-hidden">
            <div className="container mx-auto px-6 relative z-10">
              <div className="text-center max-w-3xl mx-auto mb-20">
                <h2 className="text-h2 text-brand-teal-deep mb-6">{tp("meetOur")} <span className="text-brand-gold">{tp("specialists")}</span></h2>
                <p className="text-body text-brand-teal-deep/70">
                  {tp("specialistsText")}
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
                {physios.map((physio, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-white rounded-[3rem] p-8 lg:p-12 border border-brand-teal/5 shadow-2xl hover:shadow-clinical-hover transition-all group flex flex-col md:flex-row items-center md:items-start gap-8"
                  >
                    <div className="w-40 h-40 lg:w-48 lg:h-48 rounded-3xl overflow-hidden shrink-0 shadow-inner border-4 border-brand-bg relative">
                      <Image 
                        src={physio.image || "/images/hero_cinematic.png"} 
                        alt={physio.name} 
                        fill
                        sizes="(min-width: 1024px) 25vw, 100vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-110" 
                      />
                    </div>
                    <div className="text-center md:text-left flex flex-col h-full">
                      <div className="mb-6">
                        <h3 className="text-h4 text-brand-teal-deep mb-1">{physio.name}</h3>
                        <p className="text-label text-xs text-brand-gold">{physio.title}</p>
                      </div>
                      <p className="text-body text-brand-teal-deep/70 italic mb-8 grow">
                        &ldquo;{stripQuotes(physio.bio)}&rdquo;
                      </p>
                      <Button asChild className="w-full bg-black hover:bg-brand-teal-deep text-white h-12 rounded-xl text-label text-[10px] shadow-xl transition-all">
                        <a href={getWhatsAppUrl(tw("clinicianMessage", { name: physio.name, branch: branchName }))} target="_blank" rel="noopener noreferrer">
                          {tp("bookAppointment")}
                        </a>
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
