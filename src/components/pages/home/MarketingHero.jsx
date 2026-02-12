"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

// ── Particle canvas ────────────────────────────────────────────────────────
function ParticleField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf;

    const resize = () => {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const COUNT = 55;
    const particles = Array.from({ length: COUNT }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.6 + 0.3,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      alpha: Math.random() * 0.5 + 0.1,
      color: Math.random() > 0.5 ? "255,173,141" : "255,208,128",
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
        ctx.fill();
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 90) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(255,173,141,${0.08 * (1 - dist / 90)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 2 }}
    />
  );
}

// ── Counting number animation ──────────────────────────────────────────────
function CountUp({ target, duration = 1800, delay = 0 }) {
  const [val, setVal]         = useState(0);
  const [started, setStarted] = useState(false);
  const ref                   = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setStarted(true); },
      { threshold: 0.5 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    const numeric = parseFloat(String(target).replace(/[^0-9.]/g, ""));
    const to = setTimeout(() => {
      let start = null;
      const step = (ts) => {
        if (!start) start = ts;
        const prog = Math.min((ts - start) / duration, 1);
        const ease = 1 - Math.pow(1 - prog, 3);
        setVal(Math.floor(ease * numeric));
        if (prog < 1) requestAnimationFrame(step);
        else setVal(numeric);
      };
      requestAnimationFrame(step);
    }, delay);
    return () => clearTimeout(to);
  }, [started, target, duration, delay]);

  const str     = String(target);
  const prefix  = /^[+]/.test(str) ? "+" : "";
  const postfix = /[٪%]$/.test(str) ? str[str.length - 1] : "";
  return <span className="font-en" ref={ref}>{prefix}{val}{postfix}</span>;
}

// ── Stat card ──────────────────────────────────────────────────────────────
function StatCard({ value, label, icon, countDelay, animDelay }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      className="group relative flex flex-col items-center gap-1 rounded-2xl overflow-hidden px-5 py-4 cursor-default select-none"
      style={{
        animation: `statReveal .6s cubic-bezier(.34,1.56,.64,1) ${animDelay}s both`,
        background: hovered ? "rgba(255,173,141,.09)" : "rgba(255,255,255,.04)",
        border: `1px solid ${hovered ? "rgba(255,173,141,.4)" : "rgba(255,173,141,.18)"}`,
        backdropFilter: "blur(20px)",
        boxShadow: hovered
          ? "0 20px 50px rgba(0,0,0,.5), 0 0 30px rgba(255,173,141,.2), inset 0 1px 0 rgba(255,255,255,.1)"
          : "0 8px 32px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.06)",
        transform: hovered ? "translateY(-4px) scale(1.04)" : "translateY(0) scale(1)",
        transition: "all .3s ease",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl pointer-events-none"
        style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(255,173,141,.15), transparent 70%)" }} />
      <span className="text-xl leading-none">{icon}</span>
      <span className="relative text-2xl font-black leading-none" style={{
        background: "linear-gradient(135deg,#FFD080 0%,#FFAD8D 60%,#FF8D6B 100%)",
        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
      }}>
        <CountUp target={value} delay={countDelay} />
      </span>
      <span className="text-[10px] font-bold uppercase tracking-widest text-white/40 whitespace-nowrap">{label}</span>
    </div>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────
export default function MarketingHero() {
  const t      = useTranslations("home.MarketingHero");
  const locale = useLocale();
  const isRtl  = locale === "ar";

  return (
    <section className="w-full px-3 sm:px-5 lg:px-8 py-6">
      <style>{`
        @keyframes bgDrift   { 0%{transform:scale(1.08) translate(0,0)} 50%{transform:scale(1.12) translate(-1.5%,-1%)} 100%{transform:scale(1.08) translate(0,0)} }
        @keyframes scanMove  { from{transform:translateY(-100%)} to{transform:translateY(100vh)} }
        @keyframes heroIn    { from{opacity:0;transform:scale(.93) translateY(48px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes slideUp   { from{opacity:0;transform:translateY(36px)} to{opacity:1;transform:translateY(0)} }
        @keyframes badgePop  { from{opacity:0;transform:scale(.55) translateY(-12px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes statReveal{ from{opacity:0;transform:translateY(28px) scale(.88)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes shimmer   { 0%{background-position:200% center} 100%{background-position:-200% center} }
        @keyframes orbDrift  { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(20px,-15px) scale(1.06)} 66%{transform:translate(-12px,18px) scale(.96)} }
        @keyframes orbDrift2 { 0%,100%{transform:translate(0,0)} 33%{transform:translate(-22px,10px) scale(1.08)} 66%{transform:translate(14px,-18px) scale(.94)} }
        @keyframes lineReveal{ from{transform:scaleX(0)} to{transform:scaleX(1)} }
        @keyframes glowPulse { 0%,100%{opacity:.45} 50%{opacity:1} }
        @keyframes neonFlicker{ 0%,100%{opacity:1} 92%{opacity:1} 93%{opacity:.3} 95%{opacity:1} 97%{opacity:.5} 98.5%{opacity:1} }
        @keyframes dotPing   { 0%{transform:scale(1);opacity:.8} 100%{transform:scale(2.5);opacity:0} }

        .hero-in    { animation: heroIn 1.1s cubic-bezier(.16,1,.3,1) both }
        .slide-up   { animation: slideUp .8s cubic-bezier(.22,1,.36,1) both }
        .badge-pop  { animation: badgePop .65s cubic-bezier(.34,1.56,.64,1) both }
        .line-reveal{ animation: lineReveal .95s cubic-bezier(.22,1,.36,1) both }

        .title-shimmer {
          background: linear-gradient(90deg,#fff 0%,#FFAD8D 30%,#FFD080 50%,#FFAD8D 70%,#fff 100%);
          background-size:250% auto;
          -webkit-background-clip:text;
          -webkit-text-fill-color:transparent;
          background-clip:text;
          animation: shimmer 4s linear infinite;
        }

        .cta-primary {
          position:relative; overflow:hidden;
          background: linear-gradient(135deg,#FF8D6B 0%,#FFAD8D 45%,#FFD080 100%);
          transition: transform .25s ease, box-shadow .3s ease;
        }
        .cta-primary::before {
          content:''; position:absolute; inset:0;
          background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent);
          transform:translateX(-150%) skewX(-20deg);
          transition:transform .7s ease;
        }
        .cta-primary:hover {
          transform:translateY(-3px) scale(1.02);
          box-shadow:0 20px 60px rgba(255,173,141,.55), 0 0 0 1px rgba(255,255,255,.15);
        }
        .cta-primary:hover::before { transform:translateX(150%) skewX(-20deg); }
        .cta-primary:active { transform:translateY(0) scale(.98); }

        .cta-ghost {
          position:relative; overflow:hidden;
          border:1px solid rgba(255,255,255,.18);
          background:rgba(255,255,255,.05);
          backdrop-filter:blur(12px);
          transition:all .3s ease;
        }
        .cta-ghost:hover {
          border-color:rgba(255,173,141,.5);
          background:rgba(255,173,141,.1);
          box-shadow:0 0 30px rgba(255,173,141,.15);
        }
      `}</style>

      <div
        className="hero-in relative mx-auto max-w-7xl rounded-[28px] overflow-hidden"
        style={{ boxShadow: "0 40px 120px rgba(0,0,0,.65), 0 0 0 1px rgba(255,173,141,.14)" }}
      >
        {/* ── Image shell ── */}
        <div className="relative w-full" style={{ aspectRatio: "16/7", minHeight: 380 }}>

          {/* Image */}
          <Image
            src="https://groundz.net/wp-content/uploads/2025/06/Frame-181-scaled.webp"
            alt={t("imageAlt")}
            fill priority
            className="object-cover select-none"
            style={{ animation: "bgDrift 20s ease-in-out infinite", transformOrigin: "center center" }}
          />

          {/* Gradient system */}
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top,rgba(10,4,2,.97) 0%,rgba(10,4,2,.65) 38%,rgba(10,4,2,.15) 65%,transparent 100%)", zIndex: 1 }} />
          <div className="absolute inset-0" style={{ background: isRtl
            ? "linear-gradient(to left,rgba(10,4,2,.93) 0%,rgba(10,4,2,.5) 42%,rgba(10,4,2,.08) 72%,transparent 100%)"
            : "linear-gradient(to right,rgba(10,4,2,.93) 0%,rgba(10,4,2,.5) 42%,rgba(10,4,2,.08) 72%,transparent 100%)",
            zIndex: 1 }} />
          <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at 30% 85%, rgba(230,156,127,.2) 0%, transparent 55%)", zIndex: 1 }} />

          {/* Particles */}
          <ParticleField />

          {/* Scanline texture */}
          <div className="absolute inset-0 pointer-events-none" style={{
            backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,.055) 2px,rgba(0,0,0,.055) 4px)",
            zIndex: 3,
          }} />
          {/* Moving scan beam */}
          <div className="absolute left-0 right-0 pointer-events-none" style={{
            height: 130,
            background: "linear-gradient(to bottom,transparent,rgba(255,173,141,.045),transparent)",
            animation: "scanMove 8s linear infinite",
            zIndex: 3,
          }} />

          {/* Glow orbs */}
          <div className="absolute pointer-events-none" style={{ width: 520, height: 520, borderRadius: "50%", background: "radial-gradient(circle,rgba(255,173,141,.22) 0%,transparent 70%)", filter: "blur(70px)", bottom: -130, [isRtl ? "left" : "right"]: -110, animation: "orbDrift 13s ease-in-out infinite", zIndex: 1 }} />
          <div className="absolute pointer-events-none" style={{ width: 340, height: 340, borderRadius: "50%", background: "radial-gradient(circle,rgba(255,208,128,.16) 0%,transparent 70%)", filter: "blur(55px)", top: -70, [isRtl ? "right" : "left"]: -60, animation: "orbDrift2 16s ease-in-out infinite", zIndex: 1 }} />

          {/* Top glowbar */}
          <div className="absolute top-0 left-0 right-0 h-px pointer-events-none" style={{ background: "linear-gradient(90deg,transparent,rgba(255,173,141,.65) 30%,rgba(255,208,128,.85) 50%,rgba(255,173,141,.65) 70%,transparent)", animation: "glowPulse 3.5s ease-in-out infinite", zIndex: 4 }} />

          {/* ── Content ── */}
          <div
            dir={isRtl ? "rtl" : "ltr"}
            className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10 lg:p-14"
            style={{ zIndex: 5 }}
          >
            {/* TOP — badge + corner decoration */}
            <div className="flex items-start justify-between w-full">
              <div className="badge-pop flex items-center gap-2.5 rounded-full px-4 py-2"
                style={{ animationDelay: ".12s", background: "rgba(255,173,141,.1)", border: "1px solid rgba(255,173,141,.3)", backdropFilter: "blur(16px)" }}>
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-[#FFAD8D] opacity-70" style={{ animation: "dotPing 1.4s ease-in-out infinite" }} />
                  <span className="relative h-2 w-2 rounded-full bg-[#FFAD8D]" />
                </span>
                <span className="text-xs font-bold uppercase tracking-[.18em] text-[#FFAD8D]" style={{ animation: "neonFlicker 8s ease-in-out infinite" }}>
                  {t("badge")}
                </span>
              </div>

              <div className="hidden sm:flex flex-col gap-1.5 items-end badge-pop" style={{ animationDelay: ".28s" }}>
                <span className="text-[9px] font-bold uppercase tracking-[.22em] text-white/20">{t("cornerLabel")}</span>
                <div className="flex gap-1 items-center">
                  {[12, 24, 12].map((w, i) => (
                    <div key={i} className="h-0.5 rounded-full" style={{ width: w, background: i === 1 ? "linear-gradient(90deg,#FFAD8D,#FFD080)" : "rgba(255,255,255,.15)" }} />
                  ))}
                </div>
              </div>
            </div>

            {/* BOTTOM — headline + CTA */}
            <div className="flex flex-col gap-5 max-w-2xl">

              {/* Eyebrow */}
              <div className="slide-up flex items-center gap-3" style={{ animationDelay: ".22s" }}>
                <div className="h-px w-10 line-reveal shrink-0"
                  style={{ animationDelay: ".42s", background: "linear-gradient(90deg,#FFAD8D,transparent)", transformOrigin: isRtl ? "right" : "left" }} />
                <span className="text-xs font-bold uppercase tracking-[.22em] text-[#FFAD8D]/75">{t("eyebrow")}</span>
              </div>

              {/* Title */}
              <div className="slide-up" style={{ animationDelay: ".36s" }}>
                <h2 className="text-4xl sm:text-5xl  font-black leading-[1.4] tracking-tight text-white">
                  {t("titleLine1")}
                  <br />
                  <span className="title-shimmer">{t("titleLine2")}</span>
                </h2>
              </div>

              {/* Rule */}
              <div className="slide-up" style={{ animationDelay: ".46s" }}>
                <div className="h-px line-reveal" style={{
                  animationDelay: ".58s",
                  transformOrigin: isRtl ? "right" : "left",
                  background: "linear-gradient(90deg,rgba(255,173,141,.65) 0%,rgba(255,208,128,.3) 55%,transparent 100%)",
                }} />
              </div>

              {/* Description */}
              <p className="slide-up text-base sm:text-lg leading-relaxed text-white/55 max-w-lg" style={{ animationDelay: ".5s" }}>
                {t("description")}
              </p>

              {/* CTAs */}
              <div className="slide-up flex flex-wrap items-center gap-3" style={{ animationDelay: ".64s" }}>
                <Link href={`/${locale}/contact`}
                  className="cta-primary group inline-flex items-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-black uppercase tracking-wider text-[#1a0600]">
                  <span className="relative z-10">{t("cta")}</span>
                  <svg className="relative z-10 h-4 w-4 transition-transform duration-500 group-hover:translate-x-1"
                    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
                    style={{ transform: isRtl ? "scaleX(-1)" : undefined }}>
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>

                <Link href={`/${locale}/about`}
                  className="cta-ghost group inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white/70 hover:text-white">
                  {t("learnMore")}
                  <svg className="h-4 w-4 opacity-50 group-hover:opacity-100 transition-all duration-300 group-hover:translate-x-0.5"
                    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
                    style={{ transform: isRtl ? "scaleX(-1)" : undefined }}>
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>

          {/* ── Stat cards ── */}
          <div
            dir={isRtl ? "rtl" : "ltr"}
            className="absolute bottom-6 flex gap-3"
            style={{ [isRtl ? "left" : "right"]: "clamp(20px,5vw,56px)", zIndex: 6 }}
          >
            <StatCard value={t("stat1Value")} label={t("stat1Label")} icon="🏆" countDelay={200}  animDelay={.78} />
            <StatCard value={t("stat2Value")} label={t("stat2Label")} icon="⚡" countDelay={500}  animDelay={.93} />
            <StatCard value={t("stat3Value")} label={t("stat3Label")} icon="🎯" countDelay={800}  animDelay={1.08}/>
          </div>

          {/* Bottom glowbar */}
          <div className="absolute bottom-0 left-0 right-0 h-px pointer-events-none" style={{ background: "linear-gradient(90deg,transparent,rgba(255,173,141,.4) 40%,rgba(255,208,128,.5) 50%,rgba(255,173,141,.4) 60%,transparent)", zIndex: 7 }} />
        </div>
      </div>
    </section>
  );
}