import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Pause, Play } from "lucide-react";
import { TypewriterEffect } from "@/components/ui/typewriter-effect";
import Navbar from "@/components/Navbar";
import CompanyQuote from "@/components/CompanyQuote";
import WhoWeServe from "@/components/WhoWeServe";
import Industries from "@/components/Industries";
import Info from "@/components/Info";
import Footer from "@/components/Footer";
import heroItr from "@/styles/HeroItr.module.css";

const ease = [0.22, 1, 0.36, 1] as const;

/* ────────────────────────────────────────────────────────────
   Hero slides
   0 = ITR World Tax 2027 banner (client artwork, 2172×724)
   1 = original cinematic hero
   ──────────────────────────────────────────────────────────── */

const SLIDES = [
  { label: "ITR World Tax 2027 Recommended Firm", duration: 6000 },
  // Long enough for one full typewriter cycle (~11.7s).
  { label: "ThinkTx for Tax Excellence", duration: 12000 },
] as const;

const LOGO_ALT = "ThinkTx – Redefining Tax Excellence";
const AWARD_ALT = "ITR World Tax 2027 – Recommended Firm";

/**
 * Hero slide 2 award badge (top right).
 * "outline": white-line badge straight on the photo (itr-2027-recommended-firm-outline.png). Live since 2026-12-11.
 * "tile":    the official purple badge on a white rounded tile (itr-2027-recommended-firm.png), the previous look.
 * To go back to the tile, change this one word.
 */
const SLIDE2_BADGE: "outline" | "tile" = "outline";
const SLIDE2_BADGE_STYLES = {
  outline: {
    src: "/itr-2027-recommended-firm-outline.png",
    wrapper: "",
    img: "w-24 sm:w-32 md:w-40 max-sm:[@media(max-height:620px)]:!w-20 sm:[@media(max-height:500px)]:!w-24 drop-shadow-[0_2px_12px_rgba(3,5,20,0.6)]",
  },
  tile: {
    src: "/itr-2027-recommended-firm.png",
    wrapper: "rounded-xl sm:rounded-2xl bg-white/95 p-1.5 sm:p-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.3)]",
    img: "w-20 sm:w-28 md:w-36 max-sm:[@media(max-height:620px)]:!w-16 sm:[@media(max-height:500px)]:!w-20",
  },
}[SLIDE2_BADGE];

const towersFade: React.CSSProperties = {
  WebkitMaskImage:
    "linear-gradient(to bottom, transparent 0%, #000 16%, #000 70%, transparent 100%), linear-gradient(to right, transparent 0%, #000 7%, #000 93%, transparent 100%)",
  WebkitMaskComposite: "source-in",
  maskImage:
    "linear-gradient(to bottom, transparent 0%, #000 16%, #000 70%, transparent 100%), linear-gradient(to right, transparent 0%, #000 7%, #000 93%, transparent 100%)",
  maskComposite: "intersect",
};

export default function Home() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 0.5], [0.35, 0.6]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0]);
  const contentY = useTransform(scrollYProgress, [0, 0.4], [0, -60]);

  /* ── Carousel state ── */
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  // null = follow the reduced-motion setting (off when reduced); true/false = visitor pressed play/pause
  const [userAutoplay, setUserAutoplay] = useState<boolean | null>(null);
  const [cycle, setCycle] = useState(0); // bumps to restart the timer + progress bar
  const [originalRun, setOriginalRun] = useState(0); // remounts slide 2 content so its entry animation replays
  const autoplay = userAutoplay ?? !reduceMotion;

  const goTo = useCallback(
    (index: number) => {
      setCycle((c) => c + 1);
      if (index === active) return;
      setActive(index);
      if (index === 1) setOriginalRun((r) => r + 1);
    },
    [active]
  );

  useEffect(() => {
    if (!autoplay) return;
    const timer = setTimeout(
      () => goTo((active + 1) % SLIDES.length),
      SLIDES[active].duration
    );
    return () => clearTimeout(timer);
  }, [active, cycle, autoplay, goTo]);

  /* Horizontal swipe on touch screens */
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      goTo((active + (dx < 0 ? 1 : -1) + SLIDES.length) % SLIDES.length);
    }
  };

  const fade = { duration: reduceMotion ? 0 : 1.1, ease: "easeInOut" as const };

  return (
    <div className="min-h-screen relative overflow-hidden bg-background">
      <Navbar />

      {/* ═══════════════════════════════════════════
          HERO — two-slide carousel
      ═══════════════════════════════════════════ */}
      <main
        ref={heroRef}
        className="relative h-screen supports-[height:100svh]:h-[100svh] overflow-hidden bg-[#070a1c]"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="ThinkTx highlights"
          className="absolute inset-0"
        >
          <div className="absolute inset-0" aria-live={autoplay ? "off" : "polite"}>

            {/* ── Slide 1 — ITR World Tax 2027 banner ── */}
            <motion.div
              role="group"
              aria-roledescription="slide"
              aria-label={`1 of ${SLIDES.length}`}
              inert={active !== 0}
              initial={false}
              animate={{ opacity: active === 0 ? 1 : 0 }}
              transition={fade}
              className={`absolute inset-0 ${active === 0 ? "" : "pointer-events-none"}`}
            >
              <motion.div style={{ scale: imageScale }} className="absolute inset-0">

                {/* Landscape (desktop, laptop, tablet & phone sideways): the banner fills the
                    screen edge to edge; logo and award are laid out per screen shape in
                    HeroItr.module.css (side by side from 3:2, stacked on boxier screens). */}
                <div className={`${heroItr.stage} portrait:hidden`}>
                  <Image
                    src="/hero-itr-clean.jpg"
                    alt=""
                    fill
                    priority
                    // Rendered 3× the hero's height wide (it fills the height) until 3:1, then full width.
                    sizes="(orientation: portrait) 16px, (min-aspect-ratio: 3/1) 100vw, 300vh"
                    className={heroItr.bg}
                  />
                  <div className={heroItr.shade} />
                  <div className={heroItr.overlay}>
                    <div className={heroItr.slot}>
                      <Image
                        src="/thinktx-logo-white.png"
                        alt={LOGO_ALT}
                        width={1211}
                        height={511}
                        priority
                        sizes="(orientation: portrait) 16px, 640px"
                        className={heroItr.logo}
                      />
                    </div>
                    <div className={heroItr.slot}>
                      <Image
                        src="/itr-2027-recommended-firm-white.png"
                        alt={AWARD_ALT}
                        width={644}
                        height={280}
                        priority
                        sizes="(orientation: portrait) 16px, 600px"
                        className={heroItr.award}
                      />
                    </div>
                  </div>
                </div>

                {/* Portrait (phones, tablets upright): same artwork re-stacked — logo, towers, award */}
                <div className="absolute inset-0 landscape:hidden">
                  <Image
                    src="/hero-itr-towers-backdrop.jpg"
                    alt=""
                    fill
                    unoptimized
                    className="object-cover scale-110"
                  />
                  <div className="absolute inset-0 bg-[#070a1c]/45" />
                  <div
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(100%,calc(100vh*488/724))] supports-[height:100svh]:w-[min(100%,calc(100svh*488/724))]"
                    style={{ aspectRatio: "488 / 724", ...towersFade }}
                  >
                    <Image
                      src="/hero-itr-towers.png"
                      alt=""
                      fill
                      priority
                      sizes="(orientation: portrait) 100vw, 16px"
                      className="object-cover"
                    />
                  </div>
                  {/* Legibility gradients behind logo + award */}
                  <div className="absolute inset-x-0 top-0 h-[40%] bg-gradient-to-b from-[#070a1c]/85 via-[#070a1c]/45 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-[#070a1c]/90 via-[#070a1c]/50 to-transparent" />

                  <div className="absolute inset-x-0 top-[9%] flex justify-center px-6">
                    <Image
                      src="/thinktx-logo-white.png"
                      alt={LOGO_ALT}
                      width={1211}
                      height={511}
                      priority
                      sizes="(orientation: portrait) 340px, 16px"
                      className="h-auto w-[min(64vw,30vh,340px)]"
                    />
                  </div>
                  <div className="absolute inset-x-0 bottom-[11%] flex justify-center px-6">
                    <Image
                      src="/itr-2027-recommended-firm-white.png"
                      alt={AWARD_ALT}
                      width={644}
                      height={280}
                      sizes="(orientation: portrait) 360px, 16px"
                      className="h-auto w-[min(70vw,33vh,360px)]"
                    />
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* ── Slide 2 — original cinematic hero ── */}
            <motion.div
              role="group"
              aria-roledescription="slide"
              aria-label={`2 of ${SLIDES.length}`}
              inert={active !== 1}
              initial={false}
              animate={{ opacity: active === 1 ? 1 : 0 }}
              transition={fade}
              className={`absolute inset-0 ${active === 1 ? "" : "pointer-events-none"}`}
            >
              {/* ── Full-bleed background with parallax zoom ── */}
              <motion.div style={{ scale: imageScale }} className="absolute inset-0">
                <Image
                  src="/Hero.png"
                  alt="ThinkTx Office"
                  fill
                  sizes="100vw"
                  className="object-cover object-right-top"
                />
              </motion.div>

              {/* ── Cinematic overlay — dark bottom gradient for text legibility ── */}
              <motion.div
                style={{ opacity: overlayOpacity }}
                className="absolute inset-0 bg-black pointer-events-none"
              />
              {/* Bottom-heavy gradient for content zone */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 via-[40%] to-transparent pointer-events-none" />
              {/* Left-bottom concentrated blur for text legibility */}
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_15%_85%,rgba(0,0,0,0.65)_0%,rgba(0,0,0,0.3)_40%,transparent_70%)] pointer-events-none" />
              {/* Subtle left edge for logo area */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent via-[30%] to-transparent pointer-events-none" />

              {/* Keyed so the entry animations replay each time this slide comes in */}
              <div key={originalRun} className="absolute inset-0">

                {/* ── Top-left logo ── */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.1 }}
                  className="absolute top-6 left-5 sm:top-8 sm:left-8 md:left-12 z-20"
                >
                  <Image
                    src="/Thinktx-full.png"
                    alt="ThinkTx"
                    width={320}
                    height={96}
                    className="object-contain h-14 sm:h-16 md:h-20 w-auto brightness-0 invert origin-left"
                  />
                </motion.div>

                {/* ── Award badge, top right. Look chosen by SLIDE2_BADGE at the top of this file
                       (white outline on the photo, or the purple badge on a white tile). ── */}
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.3, ease }}
                  className={`absolute top-6 right-5 sm:top-8 sm:right-8 md:right-12 z-20 ${SLIDE2_BADGE_STYLES.wrapper}`}
                >
                  <Image
                    src={SLIDE2_BADGE_STYLES.src}
                    alt={AWARD_ALT}
                    width={684}
                    height={524}
                    className={`h-auto ${SLIDE2_BADGE_STYLES.img}`}
                  />
                </motion.div>

                {/* ── Bottom content zone ── */}
                <motion.div
                  style={{ opacity: contentOpacity, y: contentY }}
                  className="absolute inset-0 flex flex-col justify-start sm:justify-end z-10"
                >
                  <div className="max-w-7xl mx-auto px-5 sm:px-8 md:px-12 w-full my-auto pt-[7.5rem] pb-20 max-sm:[@media(max-height:620px)]:!pt-[6.5rem] sm:my-0 sm:pt-0 sm:pb-12 md:pb-16 sm:[@media(max-height:500px)]:!pb-6">

                    {/* Main content grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-10 lg:gap-20 items-end">

                      {/* Left — Headline + CTAs */}
                      <div className="flex flex-col items-center sm:items-start text-center sm:text-left">

                        {/* Heading */}
                        <motion.h1
                          initial={{ opacity: 0, y: 24 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.8, delay: 0.3, ease }}
                          className="text-[clamp(2.4rem,8vw,5rem)] sm:[@media(max-height:500px)]:!text-[2.25rem] font-extrabold tracking-[-0.03em] leading-[1.05] text-white mb-4 sm:mb-5 min-h-[3.3em] sm:min-h-[2.1em] text-center sm:text-left w-full"
                        >
                          ThinkTx for{" "}
                          <br />
                          <TypewriterEffect
                            words={["Tax Excellence", "Simplifying Complexities", "Maximizing Opportunities"]}
                            className="text-accent"
                          />
                        </motion.h1>

                        {/* Body */}
                        <motion.p
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.7, delay: 0.4, ease }}
                          className="text-[15px] sm:text-base md:text-lg text-white/55 leading-relaxed max-w-[500px] mb-8 sm:mb-10 max-sm:[@media(max-height:620px)]:hidden sm:[@media(max-height:530px)]:hidden"
                        >
                          We help SMEs, startups, and corporations navigate complexities
                          with expert accounting, tax advisory, and business strategy
                          solutions.
                        </motion.p>

                        {/* CTAs */}
                        <motion.div
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.6, delay: 0.5, ease }}
                          className="flex flex-col sm:flex-row items-stretch sm:items-start gap-4 w-full sm:w-auto mt-2"
                        >
                          <Link
                            href="/contact"
                            className="group relative flex justify-center items-center gap-3 px-8 py-4 rounded-full bg-accent text-white font-bold tracking-wide text-sm transition-all duration-300 hover:shadow-[0_0_40px_rgba(238,32,70,0.4)] hover:-translate-y-0.5 w-full sm:w-auto"
                            style={{ "--pulse-color": "rgba(238,32,70,0.6)", "--duration": "1.5s" } as React.CSSProperties}
                          >
                            <span className="relative z-10 flex items-center gap-3">
                              Book a Strategy Consultation
                              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                            </span>
                            <span className="absolute top-1/2 left-1/2 w-full h-full rounded-full bg-accent animate-pulse-ring -translate-x-1/2 -translate-y-1/2" />
                          </Link>
                          <Link
                            href="/services"
                            className="flex justify-center items-center gap-3 px-8 py-4 rounded-full bg-white/[0.08] border border-white/[0.15] text-white font-bold tracking-wide text-sm backdrop-blur-md transition-all duration-300 hover:bg-white/[0.14] hover:-translate-y-0.5 w-full sm:w-auto"
                          >
                            Explore Services
                          </Link>
                        </motion.div>
                      </div>

                      {/* Right — Stats column */}
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.6, ease }}
                        className="hidden lg:flex flex-col gap-6 pb-2"
                      >
                        {[
                          { value: "40+", label: "Years Experience" },
                          { value: "500+", label: "Clients Served" },
                          { value: "98%", label: "Client Retention" },
                        ].map((stat, i) => (
                          <div
                            key={stat.label}
                            className="flex items-center gap-4"
                          >
                            {/* Thin vertical accent */}
                            <div
                              className="w-[2px] h-10 rounded-full"
                              style={{
                                background:
                                  i === 0
                                    ? "var(--accent)"
                                    : "rgba(255,255,255,0.15)",
                              }}
                            />
                            <div className="flex flex-col">
                              <span className="text-2xl font-extrabold tracking-tight text-white">
                                {stat.value}
                              </span>
                              <span className="text-[10px] text-white/40 font-semibold tracking-[0.15em] uppercase">
                                {stat.label}
                              </span>
                            </div>
                          </div>
                        ))}
                      </motion.div>
                    </div>

                    {/* Scroll indicator */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.2, duration: 0.6 }}
                      className="flex justify-center mt-10 max-sm:[@media(max-height:700px)]:hidden sm:[@media(max-height:590px)]:hidden"
                    >
                      <motion.div
                        animate={{ y: [0, 6, 0] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <ChevronDown className="w-5 h-5 text-white/25" />
                      </motion.div>
                    </motion.div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* ── Slide controls: progress per slide + pause/play ── */}
          <div className="absolute bottom-5 right-5 sm:bottom-8 sm:right-8 md:right-12 z-30 flex items-center gap-1 rounded-full bg-black/30 border border-white/15 backdrop-blur-md pl-2 pr-1 py-1">
            {SLIDES.map((slide, i) => (
              <button
                key={slide.label}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show slide ${i + 1} of ${SLIDES.length}: ${slide.label}`}
                aria-current={active === i ? "true" : undefined}
                className="group flex items-center h-7 px-1"
              >
                <span className="relative block h-1 w-7 sm:w-9 rounded-full bg-white/25 overflow-hidden group-hover:bg-white/40 transition-colors">
                  {active === i && (
                    <motion.span
                      key={cycle}
                      className="absolute inset-y-0 left-0 rounded-full bg-white"
                      initial={{ width: autoplay ? "0%" : "100%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: autoplay ? slide.duration / 1000 : 0, ease: "linear" }}
                    />
                  )}
                </span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setUserAutoplay(!autoplay);
                setCycle((c) => c + 1);
              }}
              aria-label={autoplay ? "Pause slideshow" : "Play slideshow"}
              className="w-7 h-7 rounded-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors"
            >
              {autoplay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </main>


      {/* COMPANY QUOTE + TABS */}
      <div className="relative z-10 bg-background">
        <CompanyQuote />
      </div>

      {/* WHO WE SERVE */}
      <div className="relative z-10 bg-background">
        <WhoWeServe />
      </div>

      {/* INDUSTRIES */}
      <div className="relative z-10 bg-background">
        <Industries />
      </div>

      {/* NUMBERS / STATS */}
      <div className="relative z-10 bg-background">
        <Info />
      </div>

      {/* FOOTER */}
      <Footer />
    </div>
  );
}
