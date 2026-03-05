"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface FormErrors {
  email?: string;
  password?: string;
  general?: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [success, setSuccess] = useState(false);
  const [userName, setUserName] = useState("");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 60);
  }, []);

  const slide = `transition-all duration-300 ease-out ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`;

  function validate() {
    const e: FormErrors = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      e.email = "Digite um e-mail válido";
    if (!password || password.length < 8)
      e.password = "Senha deve ter no mínimo 8 caracteres";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleLogin() {
    if (!validate()) return;
    setLoading(true);
    setErrors({});

    try {
      // Hash password with SHA-256 before sending — same as register
      const encoder = new TextEncoder();
      const hashBuffer = await crypto.subtle.digest(
        "SHA-256",
        encoder.encode(password),
      );
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const passwordHash = hashArray
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: passwordHash }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrors({ general: data.error ?? "E-mail ou senha incorretos" });
        setLoading(false);
        return;
      }

      setUserName(data.user?.name ?? "");
      setSuccess(true);
      setTimeout(() => router.push("/"), 2800);
    } catch {
      setErrors({ general: "Erro de conexão. Tente novamente." });
      setLoading(false);
    }
  }

  return (
    <>
      <style>{`
        body { font-family: -apple-system, 'SF Pro Display', 'Helvetica Neue', sans-serif; }
        input:focus { outline: none; }
        input::placeholder { color: rgba(255,255,255,0.25); }
        @keyframes bounce {
          0%,80%,100% { transform:scale(0.6); opacity:.4; }
          40%          { transform:scale(1);   opacity:1;  }
        }
        @keyframes checkIn {
          0%   { transform:scale(0) rotate(-15deg); opacity:0; }
          60%  { transform:scale(1.12) rotate(3deg); }
          100% { transform:scale(1) rotate(0deg); opacity:1; }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        @keyframes progFill { from{width:0%} to{width:100%} }
        @keyframes shake {
          0%,100% { transform:translateX(0); }
          20%     { transform:translateX(-6px); }
          40%     { transform:translateX(6px); }
          60%     { transform:translateX(-4px); }
          80%     { transform:translateX(4px); }
        }
        .shimmer {
          background: linear-gradient(90deg,#60a5fa,#a78bfa,#f472b6,#a78bfa,#60a5fa);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shimmer 3s linear infinite;
        }
        .shake { animation: shake 0.4s ease; }
      `}</style>

      {/* Background */}
      <div
        className="min-h-screen flex flex-col relative overflow-hidden"
        style={{
          background:
            "linear-gradient(160deg,#0d0d1a 0%,#0e1628 40%,#0a1020 100%)",
        }}
      >
        <div className="relative z-10 w-full px-6 pt-6">
          <div className="w-full mx-auto flex items-center justify-between">
            <button
              onClick={() => router.push("/")}
              className="flex items-center gap-1.5 text-white/40 hover:text-white/80 transition-colors active:opacity-60"
            >
              <svg width="9" height="16" viewBox="0 0 9 16" fill="none">
                <path
                  d="M7.5 1L1 8L7.5 15"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span
                style={{
                  fontFamily: "-apple-system, 'Helvetica Neue', sans-serif",
                  fontSize: 15,
                }}
              >
                Início
              </span>
            </button>
          </div>
        </div>

        {/* Ambient blobs */}
        <div
          className="absolute -top-40 -right-32 w-[480px] h-[480px] rounded-full opacity-[0.16] blur-[90px] pointer-events-none"
          style={{ background: "radial-gradient(circle,#7c3aed,transparent)" }}
        />
        <div
          className="absolute -bottom-28 -left-24 w-[400px] h-[400px] rounded-full opacity-[0.13] blur-[80px] pointer-events-none"
          style={{ background: "radial-gradient(circle,#1d4ed8,transparent)" }}
        />
        <div
          className="absolute top-1/3 right-1/4 w-[260px] h-[260px] rounded-full opacity-[0.07] blur-[60px] pointer-events-none"
          style={{ background: "radial-gradient(circle,#db2777,transparent)" }}
        />

        <div className="relative z-10 flex flex-col flex-1 w-full max-w-sm mx-auto px-6 pt-16 pb-12">
          {/* ══ SUCCESS ══ */}
          {success ? (
            <div className="flex flex-col flex-1 items-center justify-center text-center">
              <div
                className="w-28 h-28 rounded-full flex items-center justify-center mb-8"
                style={{
                  background: "linear-gradient(145deg,#2563eb,#7c3aed)",
                  boxShadow: "0 20px 60px rgba(124,58,237,0.5)",
                  animation:
                    "checkIn 0.55s cubic-bezier(0.34,1.56,0.64,1) both",
                }}
              >
                <svg width="52" height="40" viewBox="0 0 52 40" fill="none">
                  <path
                    d="M4 20L18 34L48 4"
                    stroke="white"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h2 className="shimmer text-[34px] font-bold tracking-tight mb-3">
                Bem-vindo!
              </h2>
              <p className="text-white/50 text-[17px] font-light mb-1">
                Olá,{" "}
                <span className="text-white font-medium">
                  {userName.split(" ")[0]}
                </span>
                !
              </p>
              <p className="text-white/30 text-[14px] font-light mb-14">
                Login realizado com sucesso.
              </p>
              <div
                className="w-full h-1 rounded-full overflow-hidden"
                style={{ background: "rgba(255,255,255,0.1)" }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    background: "linear-gradient(90deg,#2563eb,#7c3aed)",
                    animation: "progFill 2.8s linear both",
                  }}
                />
              </div>
              <p className="text-white/25 text-[13px] mt-4">
                Redirecionando...
              </p>
            </div>
          ) : (
            /* ══ LOGIN FORM ══ */
            <div className={`flex flex-col flex-1 ${slide}`}>
              {/* Header */}
              <div className="flex-1 flex flex-col justify-center">
                {/* Icon */}
                <div
                  className="w-[76px] h-[76px] rounded-[20px] mb-8 flex items-center justify-center"
                  style={{
                    background: "linear-gradient(145deg,#2563eb,#7c3aed)",
                    boxShadow: "0 16px 50px rgba(124,58,237,0.4)",
                  }}
                >
                  <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                    <rect
                      x="7"
                      y="16"
                      width="22"
                      height="16"
                      rx="3"
                      stroke="white"
                      strokeWidth="2.2"
                    />
                    <path
                      d="M12 16v-4a6 6 0 0112 0v4"
                      stroke="white"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <circle cx="18" cy="24" r="2" fill="white" />
                  </svg>
                </div>

                <h1 className="text-white text-[36px] font-bold tracking-tight leading-none mb-2">
                  Entrar
                </h1>
                <p className="text-white/40 text-[16px] font-light mb-10">
                  Acesse sua conta para continuar.
                </p>

                {/* General error */}
                {errors.general && (
                  <div
                    className={`flex items-center gap-3 rounded-2xl px-4 py-3.5 mb-6 ${errors.general ? "shake" : ""}`}
                    style={{
                      background: "rgba(239,68,68,0.12)",
                      border: "1px solid rgba(239,68,68,0.25)",
                    }}
                  >
                    <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center shrink-0">
                      <span className="text-white text-[11px] font-bold">
                        !
                      </span>
                    </div>
                    <span className="text-red-300 text-[14px] font-light">
                      {errors.general}
                    </span>
                  </div>
                )}

                {/* Email field */}
                <div className="mb-3">
                  <div
                    className={`rounded-2xl overflow-hidden transition-all duration-200 ${errors.email ? "ring-2 ring-red-500/50" : "ring-1 ring-white/[0.14]"}`}
                    style={{ background: "rgba(118,118,128,0.24)" }}
                  >
                    <div className="px-4 pt-3 pb-0.5">
                      <span className="text-white/50 text-[11px] font-semibold tracking-[0.08em] uppercase">
                        E-mail
                      </span>
                    </div>
                    <input
                      type="email"
                      autoFocus
                      placeholder="seu@email.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErrors((ev) => ({
                          ...ev,
                          email: undefined,
                          general: undefined,
                        }));
                      }}
                      onBlur={() => {
                        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
                          setErrors((e) => ({
                            ...e,
                            email: "Digite um e-mail válido",
                          }));
                      }}
                      onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                      className="w-full bg-transparent px-4 pb-3 pt-0.5 text-white text-[17px] font-light outline-none caret-[#0a84ff]"
                    />
                  </div>
                  {errors.email && (
                    <div className="flex items-center gap-1.5 mt-2 px-1">
                      <div className="w-3.5 h-3.5 rounded-full bg-red-500 flex items-center justify-center shrink-0">
                        <span className="text-white text-[9px] font-bold leading-none">
                          !
                        </span>
                      </div>
                      <span className="text-red-400 text-[13px] font-light">
                        {errors.email}
                      </span>
                    </div>
                  )}
                </div>

                {/* Password field */}
                <div className="mb-2">
                  <div
                    className={`rounded-2xl overflow-hidden transition-all duration-200 ${errors.password ? "ring-2 ring-red-500/50" : "ring-1 ring-white/[0.14]"}`}
                    style={{ background: "rgba(118,118,128,0.24)" }}
                  >
                    <div className="px-4 pt-3 pb-0.5">
                      <span className="text-white/50 text-[11px] font-semibold tracking-[0.08em] uppercase">
                        Senha
                      </span>
                    </div>
                    <div className="flex items-center">
                      <input
                        type={showPw ? "text" : "password"}
                        placeholder="Sua senha"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setErrors((ev) => ({
                            ...ev,
                            password: undefined,
                            general: undefined,
                          }));
                        }}
                        onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                        className="flex-1 bg-transparent px-4 pb-3 pt-0.5 text-white text-[17px] font-light outline-none caret-[#0a84ff]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw((s) => !s)}
                        className="pr-4 pb-2 text-white/40 hover:text-white/70 transition-colors"
                      >
                        {showPw ? (
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                            <line x1="1" y1="1" x2="23" y2="23" />
                          </svg>
                        ) : (
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                  {errors.password && (
                    <div className="flex items-center gap-1.5 mt-2 px-1">
                      <div className="w-3.5 h-3.5 rounded-full bg-red-500 flex items-center justify-center shrink-0">
                        <span className="text-white text-[9px] font-bold leading-none">
                          !
                        </span>
                      </div>
                      <span className="text-red-400 text-[13px] font-light">
                        {errors.password}
                      </span>
                    </div>
                  )}
                </div>

                {/* Forgot password */}
                <div className="flex justify-end mt-2 mb-8">
                  <button className="text-[#0a84ff] text-[14px] font-medium active:opacity-60 transition-opacity">
                    Esqueci minha senha
                  </button>
                </div>
              </div>

              {/* Bottom actions */}
              <div className="flex flex-col gap-4">
                {/* Login button */}
                <button
                  onClick={handleLogin}
                  disabled={loading}
                  className="w-full py-[17px] rounded-2xl text-white text-[17px] font-semibold flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98]"
                  style={{
                    background: loading
                      ? "rgba(255,255,255,0.1)"
                      : "linear-gradient(135deg,#2563eb,#7c3aed)",
                    boxShadow: loading
                      ? "none"
                      : "0 8px 30px rgba(124,58,237,0.4)",
                  }}
                >
                  {loading ? (
                    <div className="flex gap-1.5">
                      {[0, 1, 2].map((i) => (
                        <div
                          key={i}
                          className="w-2 h-2 rounded-full bg-white"
                          style={{
                            animation: `bounce 1.2s ${i * 0.2}s ease-in-out infinite`,
                          }}
                        />
                      ))}
                    </div>
                  ) : (
                    "Entrar"
                  )}
                </button>

                {/* Divider */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-white/10" />
                  <span className="text-white/25 text-[12px]">ou</span>
                  <div className="flex-1 h-px bg-white/10" />
                </div>

                {/* Register link */}
                <button
                  onClick={() => router.push("/register")}
                  className="w-full py-[17px] rounded-2xl text-[17px] font-semibold transition-all duration-200 active:scale-[0.98]"
                  style={{
                    background: "rgba(255,255,255,0.07)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "rgba(255,255,255,0.75)",
                  }}
                >
                  Criar nova conta
                </button>

                {/* Security notice */}
                <div className="flex items-center justify-center gap-2 mt-1">
                  <svg
                    className="opacity-30"
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0110 0v4" />
                  </svg>
                  <span className="text-white/25 text-[12px]">
                    Conexão segura · Criptografia SHA-256
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
