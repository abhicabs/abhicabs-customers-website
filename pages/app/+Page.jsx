import React, { useEffect, useState } from "react";
import {
  MapPin, Plane, ArrowRightLeft, Repeat, ShieldCheck, Headset,
  Zap, Star, Car, Bus, Map, HelpCircle, Sparkles, Route, Smartphone,
  CreditCard, Clock, Locate,
} from "lucide-react";
import { PHONES } from "../../src/data/businessInfo";

const APPLE_URL = "https://apps.apple.com/in/app/abhicabs/id6828792064";
const GOOGLE_URL = "https://play.google.com/store/apps/details?id=com.abhicabs24x7.rider";

/* ── Auto-redirect on mobile ── */
function useStoreRedirect() {
  useEffect(() => {
    const ua = navigator.userAgent || "";
    const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const android = /android/i.test(ua);
    if (iOS) window.location.replace(APPLE_URL);
    else if (android) window.location.replace(GOOGLE_URL);
  }, []);
}

/* ── Phone swap animation (CSS-only, 2 phones alternating) ── */
const SWAP_DURATION = "8s";
const swapStyles = `
  @keyframes swapIos {
    0%, 42%   { transform: translateX(0); opacity: 1; z-index: 2; }
    48%       { transform: translateX(-130%); opacity: 0; z-index: 0; }
    52%       { transform: translateX(130%); opacity: 0; z-index: 0; }
    94%       { transform: translateX(130%); opacity: 0; z-index: 0; }
    100%      { transform: translateX(0); opacity: 1; z-index: 2; }
  }
  @keyframes swapAndroid {
    0%, 42%   { transform: translateX(130%); opacity: 0; z-index: 0; }
    48%       { transform: translateX(130%); opacity: 0; z-index: 0; }
    54%       { transform: translateX(0); opacity: 1; z-index: 2; }
    94%       { transform: translateX(0); opacity: 1; z-index: 2; }
    100%      { transform: translateX(-130%); opacity: 0; z-index: 0; }
  }
  @keyframes labelIos { 0%, 42% { opacity: 1; } 48%, 94% { opacity: 0; } 100% { opacity: 1; } }
  @keyframes labelAndroid { 0%, 48% { opacity: 0; } 54%, 94% { opacity: 1; } 100% { opacity: 0; } }
  @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
  @keyframes orbFloat {
    0%, 100% { transform: translate(0, 0) scale(1); }
    33% { transform: translate(30px, -20px) scale(1.05); }
    66% { transform: translate(-20px, 15px) scale(.95); }
  }
`;

/* ── Apple logo SVG ── */
const AppleLogo = () => (
  <svg width="22" height="26" viewBox="0 0 17 20" fill="none">
    <path d="M13.1 10.5c0-1.7.9-3.2 2.3-4-.9-1.3-2.2-2-4-2.1-1.7-.2-3.3 1-4.2 1s-2.2-1-3.6-1C1.7 4.5 0 6.2 0 10.6c0 1.3.2 2.7.7 4 .6 1.8 2.9 6.2 5.3 6.1 1.3 0 1.7-.8 3.3-.8s2 .8 3.4.8c2.4 0 4.4-3.9 5-5.7-3.1-1.5-4.6-3-4.6-4.5zM10.7 2.8C11.6 1.7 12 .5 11.9 0c-1 .1-2.2.7-2.9 1.5-.7.8-1.2 1.8-1.1 2.8 1.1.1 2.1-.4 2.8-1.5z" fill="currentColor" />
  </svg>
);

/* ── Google Play logo SVG ── */
const PlayLogo = () => (
  <svg width="20" height="22" viewBox="0 0 20 22" fill="none">
    <path d="M1 1.3L11.4 11 1 20.7c-.3-.4-.5-.9-.5-1.5V2.8c0-.6.2-1.1.5-1.5z" fill="#4285F4" />
    <path d="M2.3.3L14 7l-2.6 2.5L2.3.3z" fill="#EA4335" />
    <path d="M14 15L2.3 21.7l9.1-8.2L14 15z" fill="#34A853" />
    <path d="M15.1 9.5l3 1.7c.5.3.8.8.8 1.3s-.3 1-.8 1.3l-3 1.7-2.8-2.5 2.8-2.5z" fill="#FBBC05" />
  </svg>
);

/* ── Store badge buttons ── */
function StoreBadges({ className = "" }) {
  return (
    <div className={`flex gap-3 flex-wrap ${className}`}>
      <a href={APPLE_URL} className="inline-flex items-center gap-2.5 px-5 py-3 rounded-[14px] bg-white text-[#111] font-semibold text-sm no-underline hover:-translate-y-0.5 hover:shadow-xl transition-all relative overflow-hidden">
        <AppleLogo />
        <span><small className="block text-[.58rem] font-normal opacity-65 leading-none">Download on the</small><span className="block text-[.92rem] font-bold leading-tight">App Store</span></span>
      </a>
      <a href={GOOGLE_URL} className="inline-flex items-center gap-2.5 px-5 py-3 rounded-[14px] bg-[#1a1a1a] text-white font-semibold text-sm no-underline border border-[#2a2a2a] hover:-translate-y-0.5 hover:shadow-xl transition-all relative overflow-hidden">
        <PlayLogo />
        <span><small className="block text-[.58rem] font-normal opacity-65 leading-none">GET IT ON</small><span className="block text-[.92rem] font-bold leading-tight">Google Play</span></span>
      </a>
    </div>
  );
}

/* ── Feature card ── */
function FeatureCard({ icon: Icon, title, children }) {
  return (
    <div className="p-6 rounded-[18px] bg-[#111] border border-[#1e1e1e] hover:border-[rgba(255,213,79,.12)] hover:bg-[#181818] hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(0,0,0,.3)] transition-all relative overflow-hidden group">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[rgba(255,213,79,.2)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="w-[46px] h-[46px] rounded-[13px] bg-gradient-to-br from-[rgba(255,213,79,.12)] to-[rgba(255,213,79,.04)] border border-[rgba(255,213,79,.08)] flex items-center justify-center mb-4 text-[#FFD54F]">
        <Icon size={21} />
      </div>
      <h3 className="text-[.92rem] font-bold mb-1 tracking-tight">{title}</h3>
      <p className="text-[.78rem] text-[#888] leading-relaxed">{children}</p>
    </div>
  );
}

/* ── Section label pill ── */
function SectionLabel({ icon: Icon, children }) {
  return (
    <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[rgba(255,213,79,.08)] text-[#FFD54F] text-[.7rem] font-bold uppercase tracking-widest mb-5 border border-[rgba(255,213,79,.1)]">
      <Icon size={13} /> {children}
    </div>
  );
}

/* ── FAQ item ── */
function FaqItem({ q, a }) {
  return (
    <div className="p-6 rounded-[18px] bg-[#111] border border-[#1e1e1e] hover:border-[rgba(255,213,79,.12)] transition-all">
      <h3 className="text-[.92rem] font-bold mb-1">{q}</h3>
      <p className="text-[.78rem] text-[#888] leading-relaxed">{a}</p>
    </div>
  );
}

/* ═══════════════════ PAGE ═══════════════════ */
export default function DownloadAppPage() {
  useStoreRedirect();

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: swapStyles }} />

      {/* Ambient glow */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute rounded-full blur-[80px] opacity-[.07] w-[600px] h-[600px] bg-[#FFD54F] -top-[10%] -right-[5%]" style={{ animation: "orbFloat 12s ease-in-out infinite" }} />
        <div className="absolute rounded-full blur-[80px] opacity-[.07] w-[400px] h-[400px] bg-[#ff9800] bottom-[10%] -left-[5%]" style={{ animation: "orbFloat 15s ease-in-out infinite reverse" }} />
        <div className="absolute rounded-full blur-[80px] opacity-[.07] w-[300px] h-[300px] bg-[#FFD54F] top-[50%] left-[40%]" style={{ animation: "orbFloat 10s ease-in-out infinite 3s" }} />
      </div>

      {/* ── HERO ── */}
      <section id="download" className="min-h-screen flex items-center justify-center px-6 pt-28 pb-16 relative z-[1]">
        <div className="max-w-[1140px] w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left: text */}
          <div className="text-center lg:text-left">
            <h1 className="text-[clamp(2.2rem,5vw,3.4rem)] font-black leading-[1.1] tracking-tight mb-5">
              Download Abhi Cabs<br />
              <span className="bg-gradient-to-r from-[#FFD54F] to-[#ffab00] bg-clip-text text-transparent">24&times;7 Taxi Booking App</span>
            </h1>
            <p className="text-[1.05rem] text-[#aaa] mb-10 max-w-[440px] leading-relaxed mx-auto lg:mx-0">
              Planning your next journey? Download the Abhi Cabs 24&times;7 app and explore convenient travel options for everyday rides, airport journeys, family trips and outstation travel.
            </p>

            {/* Stats */}
            <div className="flex gap-8 mb-10 justify-center lg:justify-start">
              {[["50K+", "Downloads"], ["4.8", "App Rating"], ["24/7", "Support"]].map(([num, label]) => (
                <div key={label}>
                  <div className="text-2xl font-extrabold text-[#FFD54F] leading-none">{num}</div>
                  <div className="text-[.68rem] text-[#888] uppercase tracking-wider mt-1">{label}</div>
                </div>
              ))}
            </div>

            {/* Store badges */}
            <StoreBadges className="mb-10 justify-center lg:justify-start" />

            {/* QR Code */}
            <div className="hidden lg:flex flex-col items-center gap-4 p-7 bg-[#111] rounded-[22px] border border-[#1e1e1e] max-w-[500px] text-center hover:border-[rgba(255,213,79,.2)] hover:shadow-[0_8px_32px_rgba(255,213,79,.06)] transition-all">
              <div className="w-[180px] h-[180px] bg-white rounded-[18px] flex items-center justify-center p-2.5 shadow-[0_4px_16px_rgba(0,0,0,.2)]">
                <img src="/images/abhicabs-scanner.png" alt="Scan to download AbhiCabs" className="w-full h-full object-contain" />
              </div>
              <div className="text-[.85rem] text-[#aaa] leading-relaxed">
                <strong className="text-white font-bold block mb-1 text-base">Scan to Download</strong>
                Point your phone camera at this QR code to download AbhiCabs instantly.
                <div className="text-[.72rem] text-[#888] mt-1.5 flex items-center justify-center gap-1"><Smartphone size={13} className="text-[#FFD54F]" /> Works with any camera app</div>
              </div>
            </div>
          </div>

          {/* Right: phone mockups */}
          <div className="flex justify-center items-center relative">
            {/* Floating badges */}
            <div className="absolute top-[8%] right-[-20px] hidden lg:flex items-center px-4 py-2 rounded-xl bg-[rgba(17,17,17,.9)] backdrop-blur-lg border border-[rgba(255,255,255,.06)] text-[.72rem] font-semibold text-[#e0e0e0] shadow-[0_12px_32px_rgba(0,0,0,.4)]" style={{ animation: "float 4s ease-in-out infinite" }}>
              <Zap size={14} className="text-[#FFD54F] mr-1.5" /> Instant Booking
            </div>
            <div className="absolute bottom-[18%] left-[-24px] hidden lg:flex items-center px-4 py-2 rounded-xl bg-[rgba(17,17,17,.9)] backdrop-blur-lg border border-[rgba(255,255,255,.06)] text-[.72rem] font-semibold text-[#e0e0e0] shadow-[0_12px_32px_rgba(0,0,0,.4)]" style={{ animation: "float 4s ease-in-out infinite 2s" }}>
              <ShieldCheck size={14} className="text-[#FFD54F] mr-1.5" /> Verified Drivers
            </div>
            <div className="absolute top-[50%] right-[-28px] hidden lg:flex items-center px-4 py-2 rounded-xl bg-[rgba(17,17,17,.9)] backdrop-blur-lg border border-[rgba(255,255,255,.06)] text-[.72rem] font-semibold text-[#e0e0e0] shadow-[0_12px_32px_rgba(0,0,0,.4)]" style={{ animation: "float 4s ease-in-out infinite 1s" }}>
              <Star size={14} className="text-[#FFD54F] mr-1.5" /> 4.8 Rating
            </div>

            {/* Phone stage */}
            <div className="relative w-[280px] h-[580px] max-sm:w-[220px] max-sm:h-[490px]">
              {/* iOS */}
              <div className="absolute top-0 left-0 w-full" style={{ animation: `swapIos ${SWAP_DURATION} ease-in-out infinite` }}>
                <div className="flex items-center justify-center gap-1.5 text-[.72rem] font-semibold text-[#aaa] mb-2" style={{ animation: `labelIos ${SWAP_DURATION} ease-in-out infinite` }}>
                  <AppleLogo /> iPhone
                </div>
                <div className="w-[260px] h-[530px] max-sm:w-[210px] max-sm:h-[440px] mx-auto rounded-[44px] border-[2.5px] border-[#2a2a2a] bg-gradient-to-br from-[#1c1c1c] to-[#111] overflow-hidden relative shadow-[0_30px_60px_rgba(0,0,0,.5),0_0_0_1px_rgba(255,255,255,.03),inset_0_1px_0_rgba(255,255,255,.05)]">
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 w-[85px] h-6 bg-[#111] rounded-xl z-[2] shadow-[0_1px_3px_rgba(0,0,0,.3)]" />
                  <img src="/images/app-ios-screenshot.png" alt="AbhiCabs iOS App" className="w-full h-full object-cover object-top" />
                </div>
              </div>
              {/* Android */}
              <div className="absolute top-0 left-0 w-full" style={{ animation: `swapAndroid ${SWAP_DURATION} ease-in-out infinite` }}>
                <div className="flex items-center justify-center gap-1.5 text-[.72rem] font-semibold text-[#aaa] mb-2" style={{ animation: `labelAndroid ${SWAP_DURATION} ease-in-out infinite` }}>
                  <PlayLogo /> Android
                </div>
                <div className="w-[260px] h-[530px] max-sm:w-[210px] max-sm:h-[440px] mx-auto rounded-[30px] border-[2.5px] border-[#2a2a2a] bg-gradient-to-br from-[#1c1c1c] to-[#111] overflow-hidden relative shadow-[0_30px_60px_rgba(0,0,0,.5),0_0_0_1px_rgba(255,255,255,.03)]">
                  <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#1a1a1a] border border-[#333] z-[2]" />
                  <img src="/images/app-android-screenshot.png" alt="AbhiCabs Android App" className="w-full h-full object-cover object-top" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TRUST STRIP ── */}
      <section className="py-12 px-6 border-t border-b border-[#1e1e1e] relative z-[1]">
        <div className="max-w-[900px] mx-auto flex items-center justify-center gap-8 md:gap-12 flex-wrap">
          {[
            [ShieldCheck, "Verified Drivers"],
            [CreditCard, "Secure Payments"],
            [Locate, "Live GPS Tracking"],
            [Clock, "On-Time Guarantee"],
            [Headset, "24/7 Support"],
          ].map(([Icon, label]) => (
            <div key={label} className="flex items-center gap-2 text-[#aaa] text-sm font-medium">
              <Icon size={18} className="text-[#FFD54F]" /> {label}
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES / WHY CHOOSE ── */}
      <section className="py-24 px-6 relative z-[1]">
        <div className="max-w-[1050px] mx-auto">
          <SectionLabel icon={Sparkles}>Why Choose Abhi Cabs?</SectionLabel>
          <h2 className="text-[clamp(1.7rem,3.5vw,2.4rem)] font-extrabold mb-2 tracking-tight">A good journey starts with easy travel planning</h2>
          <p className="text-[#888] text-[.95rem] mb-14 max-w-[480px] leading-relaxed">The Abhi Cabs app connects travellers with car rental and taxi booking services for every need.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FeatureCard icon={MapPin} title="Local Car Rentals">Need a car for shopping, office meetings, hospital visits or sightseeing? Explore local car rental services for convenient city travel with a driver.</FeatureCard>
            <FeatureCard icon={Plane} title="Airport Pickup & Drop">Travelling to or from the airport? Plan a comfortable journey with our airport taxi booking services.</FeatureCard>
            <FeatureCard icon={ArrowRightLeft} title="One-Way Outstation">Travelling to another city without a return journey? Explore one-way cab booking options for outstation travel.</FeatureCard>
            <FeatureCard icon={Repeat} title="Round-Trip Rentals">Planning a family holiday or weekend road trip? Check round-trip cab services to arrange your return journey.</FeatureCard>
            <FeatureCard icon={ShieldCheck} title="Verified Drivers">Travel with experienced and verified drivers. Track your ride in real-time with live GPS sharing.</FeatureCard>
            <FeatureCard icon={Headset} title="24/7 Support">Need booking assistance? Our support team is available round the clock via call, chat, or WhatsApp.</FeatureCard>
          </div>
        </div>
      </section>

      {/* ── HOW TO DOWNLOAD ── */}
      <section className="py-24 px-6 relative z-[1]">
        <div className="max-w-[850px] mx-auto text-center">
          <SectionLabel icon={Route}>How to Download</SectionLabel>
          <h2 className="text-[clamp(1.7rem,3.5vw,2.4rem)] font-extrabold mb-2 tracking-tight">Get the Abhi Cabs App</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-14 relative">
            {/* Connector line (desktop) */}
            <div className="hidden sm:block absolute top-6 left-[calc(16.66%+24px)] right-[calc(16.66%+24px)] h-0.5 bg-gradient-to-r from-[#FFD54F] via-[rgba(255,213,79,.3)] to-[#FFD54F] rounded" />
            {[
              ["1", "Tap Download", "Click the Download for Android or iOS button above."],
              ["2", "Install the App", "Open the store listing and tap Install (Android) or Get (iPhone)."],
              ["3", "Start Booking", "Open the app, follow the on-screen instructions and plan your first journey."],
            ].map(([num, title, desc]) => (
              <div key={num} className="text-center relative">
                <div className="w-[50px] h-[50px] rounded-full bg-gradient-to-br from-[#FFD54F] to-[#FFB300] text-[#111] font-extrabold text-lg inline-flex items-center justify-center mb-5 shadow-[0_6px_20px_rgba(255,213,79,.25)] relative z-[1]">{num}</div>
                <h3 className="text-[.95rem] font-bold mb-1">{title}</h3>
                <p className="text-[.8rem] text-[#888] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 px-6 text-center relative z-[1]">
        <div className="max-w-[600px] mx-auto p-10 md:p-14 rounded-3xl bg-gradient-to-br from-[rgba(255,213,79,.06)] to-[rgba(255,213,79,.02)] border border-[rgba(255,213,79,.1)] relative overflow-hidden">
          <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold mb-2 relative">
            Ready for Your <span className="bg-gradient-to-r from-[#FFD54F] to-[#ffab00] bg-clip-text text-transparent">Next Journey</span>?
          </h2>
          <p className="text-[#aaa] text-[.95rem] mb-4 relative">From everyday city travel to memorable family road trips, make your travel plans with Abhi Cabs 24&times;7.</p>
          <p className="text-[#888] text-[.82rem] mb-6 relative">
            Need assistance? Call{" "}
            <a href={PHONES[0].href} className="text-[#FFD54F] no-underline font-semibold">{PHONES[0].label}</a> or{" "}
            <a href={PHONES[1].href} className="text-[#FFD54F] no-underline font-semibold">{PHONES[1].label}</a>
          </p>
          <StoreBadges className="justify-center relative" />
        </div>
      </section>

      {/* ── VEHICLES ── */}
      <section className="pt-8 pb-24 px-6 relative z-[1]">
        <div className="max-w-[1050px] mx-auto">
          <SectionLabel icon={Car}>Vehicle Options</SectionLabel>
          <h2 className="text-[clamp(1.7rem,3.5vw,2.4rem)] font-extrabold mb-2 tracking-tight">Choose the Right Vehicle for Your Journey</h2>
          <p className="text-[#888] text-[.95rem] mb-14 max-w-[480px] leading-relaxed">Every trip is different. Explore vehicle options depending on your destination, passenger count and availability.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              [Car, "Swift Dzire"], [Car, "Ertiga"], [Car, "Toyota Innova"],
              [Car, "Innova Hycross"], [Bus, "Tempo Traveller"], [Bus, "Force Urbania"],
            ].map(([Icon, name]) => (
              <div key={name} className="p-5 rounded-[18px] bg-[#111] border border-[#1e1e1e] hover:border-[rgba(255,213,79,.12)] hover:-translate-y-1 transition-all text-center">
                <div className="w-[46px] h-[46px] rounded-[13px] bg-gradient-to-br from-[rgba(255,213,79,.12)] to-[rgba(255,213,79,.04)] border border-[rgba(255,213,79,.08)] flex items-center justify-center mx-auto mb-3 text-[#FFD54F]">
                  <Icon size={21} />
                </div>
                <h3 className="text-[.85rem] font-bold">{name}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── POPULAR ROUTES ── */}
      <section className="pb-24 px-6 relative z-[1]">
        <div className="max-w-[1050px] mx-auto">
          <SectionLabel icon={Map}>Popular Routes</SectionLabel>
          <h2 className="text-[clamp(1.7rem,3.5vw,2.4rem)] font-extrabold mb-2 tracking-tight">Popular Cab Routes &amp; Services</h2>
          <p className="text-[#888] text-[.95rem] mb-14 max-w-[480px] leading-relaxed">Explore popular cab routes, local car rentals and airport taxi services.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-6 rounded-[18px] bg-[#111] border border-[#1e1e1e]">
              <h3 className="text-[#FFD54F] text-[.8rem] font-bold mb-3">Local Car Rentals</h3>
              <div className="text-[.78rem] text-[#888] leading-[2.2]">
                {["Bangalore", "Mangaluru", "Tirupati", "Visakhapatnam", "Pune", "Hyderabad", "Mumbai"].map(c => (
                  <a key={c} href={`/${c.toLowerCase()}/car-rental`} className="block text-[#aaa] no-underline hover:text-[#FFD54F] transition-colors">Car Rental in {c}</a>
                ))}
              </div>
            </div>
            <div className="p-6 rounded-[18px] bg-[#111] border border-[#1e1e1e]">
              <h3 className="text-[#FFD54F] text-[.8rem] font-bold mb-3">Popular Outstation Routes</h3>
              <div className="text-[.78rem] text-[#888] leading-[2.2]">
                {["Mysore", "Coorg", "Mangalore", "Chennai", "Hyderabad", "Goa"].map(c => (
                  <a key={c} href="/one-way-cabs" className="block text-[#aaa] no-underline hover:text-[#FFD54F] transition-colors">Bangalore to {c} Cab</a>
                ))}
              </div>
            </div>
            <div className="p-6 rounded-[18px] bg-[#111] border border-[#1e1e1e]">
              <h3 className="text-[#FFD54F] text-[.8rem] font-bold mb-3">Airport Taxi Services</h3>
              <div className="text-[.78rem] text-[#888] leading-[2.2]">
                {["Bangalore", "Hyderabad", "Pune"].map(c => (
                  <a key={c} href="/airport-taxi" className="block text-[#aaa] no-underline hover:text-[#FFD54F] transition-colors">{c} Airport Taxi</a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="pb-24 px-6 relative z-[1]">
        <div className="max-w-[800px] mx-auto">
          <SectionLabel icon={HelpCircle}>FAQ</SectionLabel>
          <h2 className="text-[clamp(1.7rem,3.5vw,2.4rem)] font-extrabold mb-8 tracking-tight">Frequently Asked Questions</h2>
          <div className="flex flex-col gap-3">
            <FaqItem q="What is the Abhi Cabs 24×7 app?" a="The Abhi Cabs 24×7 app is intended to help customers access Abhi Cabs travel and vehicle booking services." />
            <FaqItem q="Where can I download the Abhi Cabs app?" a="Use the official download buttons on this page to access the App Store or Google Play Store listings." />
            <FaqItem q="Can I book local car rentals with Abhi Cabs?" a="Yes. Abhi Cabs offers local car rentals with drivers at supported locations, subject to availability." />
            <FaqItem q="Does Abhi Cabs provide airport taxi services?" a="Yes. You can arrange airport pickup and drop-off services through the Abhi Cabs app." />
            <FaqItem q="Can I book an outstation car with Abhi Cabs?" a="Yes. Abhi Cabs provides one-way and round-trip outstation travel services." />
            <FaqItem q="Which vehicles are available?" a="Vehicle options include sedans, SUVs, Innova vehicles, Tempo Travellers, Force Urbania and buses, subject to availability." />
          </div>
        </div>
      </section>
    </>
  );
}
