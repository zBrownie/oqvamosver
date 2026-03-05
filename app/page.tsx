"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);

  const [inView, setInView] = useState(false);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setInView(true);
      },
      { threshold },
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

export default function LandingPage() {
  const router = useRouter();
  const [user, setUser] = useState<{
    _id: string;
    name: string;
    email: string;
  } | null>(null);

  const hero = useInView(0.1);

  const reveal = (inView: boolean, delay = 0) =>
    `transition-all duration-700 ease-out ${delay ? `delay-[${delay}ms]` : ""} ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`;

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    try {
      const uRes = await fetch("/api/auth/me");
      if (!uRes.ok) {
        // router.push("/login");
        return;
      }
      const uData = await uRes.json();

      setUser(uData.user);
    } catch {
    } finally {
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body {
          font-family: 'DM Sans', -apple-system, sans-serif;
          background: #0d0d1a;
          color: #f0ede6;
          overflow-x: hidden;
        }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 99px; }

        .ff-syne { font-family: 'Syne', sans-serif; }

        /* glass card */
        .glass {
          background: rgba(118,118,128,0.13);
          border: 1px solid rgba(255,255,255,0.09);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }

        /* gradient text */
        .grad-text {
          background: linear-gradient(135deg,#60a5fa 0%,#a78bfa 50%,#f472b6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* button primary */
        .btn-primary {
          background: linear-gradient(135deg,#2563eb,#7c3aed);
          box-shadow: 0 8px 30px rgba(124,58,237,0.4);
          transition: transform 0.2s, box-shadow 0.2s;
          padding: 0.5em 1.25em;
        }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 40px rgba(124,58,237,0.55); }
        .btn-primary:active { transform: translateY(0); }

        /* button ghost */
        .btn-ghost {
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.12);
          transition: background 0.2s, border-color 0.2s;
          padding: 0.5em 1.25em;
        }
        .btn-ghost:hover { background: rgba(255,255,255,0.11); border-color: rgba(255,255,255,0.2); }

        /* nav blur */
        .nav-bg {
          background: rgba(13,13,26,0.82);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }

        /* feature card hover */
        .feat-card {
          transition: transform 0.25s ease, border-color 0.25s ease;
        }
        .feat-card:hover { transform: translateY(-4px); border-color: rgba(255,255,255,0.16) !important; }

        /* mock card hover */
        .mock-row {
          transition: background 0.2s;
        }
        .mock-row:hover { background: rgba(255,255,255,0.055) !important; }

        /* ep bar */
        .ep-bar { transition: width 1s 0.3s cubic-bezier(0.22,1,0.36,1); }

        /* ticker */
        @keyframes ticker { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        .ticker-inner { animation: ticker 20s linear infinite; }

        /* shimmer */
        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        .shimmer-text {
          background: linear-gradient(90deg,#60a5fa,#a78bfa,#f472b6,#a78bfa,#60a5fa);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shimmer 4s linear infinite;
        }

        /* check pop */
        @keyframes checkIn {
          0%  { transform:scale(0) rotate(-15deg); opacity:0; }
          60% { transform:scale(1.1) rotate(3deg); }
          100%{ transform:scale(1)  rotate(0);    opacity:1; }
        }

        /* mobile menu */
        .mobile-menu {
          transition: opacity 0.2s, transform 0.2s;
        }
        .mobile-menu.open { opacity:1; transform:translateY(0); pointer-events:all; }
        .mobile-menu.closed { opacity:0; transform:translateY(-8px); pointer-events:none; }
      `}</style>

      <div
        style={{
          background:
            "linear-gradient(160deg,#0d0d1a 0%,#0e1628 45%,#0a1020 100%)",
          minHeight: "100dvh",
        }}
      >
        {/* ── ambient blobs (decorative, pointer-events:none) ── */}
        <div
          className="fixed inset-0 pointer-events-none overflow-hidden"
          style={{ zIndex: 0 }}
        >
          <div
            className="absolute -top-48 -left-32 w-[560px] h-[560px] rounded-full opacity-[0.14] blur-[100px]"
            style={{
              background: "radial-gradient(circle,#7c3aed,transparent)",
            }}
          />
          <div
            className="absolute -bottom-40 -right-24 w-[480px] h-[480px] rounded-full opacity-[0.11] blur-[90px]"
            style={{
              background: "radial-gradient(circle,#1d4ed8,transparent)",
            }}
          />
          <div
            className="absolute top-1/2 right-1/3 w-[300px] h-[300px] rounded-full opacity-[0.06] blur-[70px]"
            style={{
              background: "radial-gradient(circle,#db2777,transparent)",
            }}
          />
        </div>

        {/* ════════════ HERO ════════════ */}
        <section
          ref={hero.ref}
          className="relative z-10 min-h-screen flex flex-col items-center justify-center text-center px-5 pt-20 pb-12"
        >
          {/* Eyebrow badge */}
          <div
            className={`${reveal(hero.inView, 0)} inline-flex items-center gap-2 mb-6 px-4 py-1.5 rounded-full`}
            style={{
              background: "rgba(124,58,237,0.12)",
              border: "1px solid rgba(124,58,237,0.25)",
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full animate-pulse bg-violet-400" />
            <span className="ff-syne text-[11px] font-700 tracking-widest uppercase text-violet-300">
              Assista junto. De verdade.
            </span>
          </div>

          {/* Headline */}
          <h1
            className={`${reveal(hero.inView, 100)} ff-syne font-800 leading-[1.05] tracking-tight mb-6`}
            style={{ fontSize: "clamp(42px, 9vw, 96px)" }}
          >
            <span className="text-white block">Sua lista.</span>
            <span className="grad-text block">Seus amigos.</span>
            <span className="text-white block">Uma tela.</span>
          </h1>

          {/* Sub */}
          <p
            className={`${reveal(hero.inView, 200)} max-w-xl mx-auto text-white/45 leading-relaxed mb-10`}
            style={{ fontSize: "clamp(15px,2.5vw,18px)", fontWeight: 300 }}
          >
            Crie grupos, monte listas de filmes e séries, acompanhe o progresso
            de cada membro e nunca mais perca a conversa sobre o último
            episódio.
          </p>

          {/* CTAs */}
          {!!user ? (
            <div
              className={`${reveal(hero.inView, 300)} flex flex-col sm:flex-row items-center gap-3 w-full max-w-sm sm:max-w-none sm:w-auto`}
            >
              <button
                onClick={() => router.push("/dashboard")}
                className="btn-primary w-full sm:w-auto ff-syne font-700 text-[16px] px-8 py-4 rounded-2xl text-white"
              >
                Dashboard
              </button>
            </div>
          ) : (
            <div
              className={`${reveal(hero.inView, 300)} flex flex-col sm:flex-row items-center gap-3 w-full max-w-sm sm:max-w-none sm:w-auto`}
            >
              <button
                onClick={() => router.push("/register")}
                className="btn-primary w-full sm:w-auto ff-syne font-700 text-[16px] px-8 py-4 rounded-2xl text-white"
              >
                Criar grupo grátis
              </button>
              <button
                onClick={() => router.push("/login")}
                className="btn-ghost w-full sm:w-auto ff-syne font-700 text-[16px] px-8 py-4 rounded-2xl text-white/80"
              >
                Já tenho conta
              </button>
            </div>
          )}
        </section>

        {/* ════════════ FOOTER ════════════ */}
        <footer
          className="relative z-10 border-t px-5 py-8"
          style={{ borderColor: "rgba(255,255,255,0.06)" }}
        >
          <div className="w-full mx-auto flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
            <p className="text-white/20 text-[12px] text-center">
              © 2025 WatchTogether · Feito com 🎬
            </p>
          </div>
        </footer>
      </div>
    </>
  );
}
