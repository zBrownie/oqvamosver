"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PrimaryBtn } from "./components/PrimaryBtn";
import { BackBtn } from "./components/BackBtn";
import { Dots } from "./components/Dots";
import { InputCard } from "./components/InputCard";
import { EyeBtn } from "./components/EyeBtn";

interface FormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}
interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

type Step = "welcome" | "name" | "email" | "password" | "review" | "success";

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("welcome");
  const [form, setForm] = useState<FormData>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [dir, setDir] = useState<"forward" | "back">("forward");
  const [showPw, setShowPw] = useState(false);
  const [showCPw, setShowCPw] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 60);
  }, []);

  function goTo(next: Step, direction: "forward" | "back" = "forward") {
    setDir(direction);
    setVisible(false);
    setTimeout(() => {
      setStep(next);
      setVisible(true);
    }, 260);
  }

  function validateName() {
    if (!form.name.trim() || form.name.trim().length < 2) {
      setErrors((e) => ({ ...e, name: "Digite seu nome completo" }));
      return false;
    }
    setErrors((e) => ({ ...e, name: undefined }));
    return true;
  }

  function validateEmail() {
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setErrors((e) => ({ ...e, email: "Digite um e-mail válido" }));
      return false;
    }
    setErrors((e) => ({ ...e, email: undefined }));
    return true;
  }

  function validatePassword() {
    let ok = true;
    if (form.password.length < 8) {
      setErrors((e) => ({ ...e, password: "Mínimo de 8 caracteres" }));
      ok = false;
    } else {
      setErrors((e) => ({ ...e, password: undefined }));
    }
    if (form.confirmPassword && form.confirmPassword !== form.password) {
      setErrors((e) => ({ ...e, confirmPassword: "As senhas não coincidem" }));
      ok = false;
    } else {
      setErrors((e) => ({ ...e, confirmPassword: undefined }));
    }
    return ok;
  }

  /* password strength */
  function pwStrength(pw: string): {
    score: number;
    label: string;
    color: string;
  } {
    if (!pw) return { score: 0, label: "", color: "" };
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    if (score <= 1) return { score, label: "Fraca", color: "#ef4444" };
    if (score <= 3) return { score, label: "Média", color: "#f59e0b" };
    return { score, label: "Forte", color: "#22c55e" };
  }

  async function handleFinish() {
    if (!validatePassword()) return;
    if (form.confirmPassword !== form.password) return;

    setLoading(true);
    try {
      // ── Client-side hashing with SHA-256 via Web Crypto API ──
      // bcrypt must run server-side; we send a SHA-256 digest so the
      // plain-text password never travels over the wire, then bcrypt
      // re-hashes it on the server before storing in MongoDB.
      const encoder = new TextEncoder();
      const hashBuffer = await crypto.subtle.digest(
        "SHA-256",
        encoder.encode(form.password),
      );
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const passwordHash = hashArray
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");

      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: passwordHash,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.error?.includes("duplicate") || data.error?.includes("E11000"))
          setErrors({ email: "Este e-mail já está em uso" });
        setLoading(false);
        return;
      }
      goTo("success");
      setTimeout(() => router.push("/"), 3200);
    } catch {
      setLoading(false);
    }
  }

  const slide = `transition-all duration-300 ease-out ${
    visible
      ? "opacity-100 translate-x-0"
      : dir === "forward"
        ? "opacity-0 translate-x-8"
        : "opacity-0 -translate-x-8"
  }`;

  const strength = pwStrength(form.password);

  return (
    <>
      <style>{`
        body { font-family: -apple-system, 'SF Pro Display', 'Helvetica Neue', sans-serif; }
        input::placeholder { color: rgba(255,255,255,0.25); }
        input:focus { outline: none; }
        @keyframes bounce {
          0%,80%,100% { transform:scale(0.6); opacity:.4; }
          40%          { transform:scale(1);   opacity:1;  }
        }
        @keyframes checkIn {
          0%   { transform:scale(0) rotate(-15deg); opacity:0; }
          60%  { transform:scale(1.1) rotate(3deg); }
          100% { transform:scale(1) rotate(0); opacity:1; }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        @keyframes progFill { from{width:0%} to{width:100%} }
        .shimmer {
          background: linear-gradient(90deg,#60a5fa,#a78bfa,#f472b6,#a78bfa,#60a5fa);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shimmer 3s linear infinite;
        }
      `}</style>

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
          className="absolute -top-40 -left-32 w-[500px] h-[500px] rounded-full opacity-[0.18] blur-[90px] pointer-events-none"
          style={{ background: "radial-gradient(circle,#6d28d9,transparent)" }}
        />
        <div
          className="absolute -bottom-32 -right-24 w-[420px] h-[420px] rounded-full opacity-[0.15] blur-[80px] pointer-events-none"
          style={{ background: "radial-gradient(circle,#1d4ed8,transparent)" }}
        />

        <div className="relative z-10 flex flex-col flex-1 w-full max-w-sm mx-auto px-6 pt-16 pb-12">
          {/* ══════ WELCOME ══════ */}
          {step === "welcome" && (
            <div className={`flex flex-col flex-1 ${slide}`}>
              <div className="flex-1 flex flex-col items-center justify-center text-center">
                <div
                  className="w-[88px] h-[88px] rounded-[22px] mb-8 flex items-center justify-center"
                  style={{
                    background: "linear-gradient(145deg,#2563eb,#7c3aed)",
                    boxShadow: "0 20px 60px rgba(124,58,237,0.45)",
                  }}
                >
                  <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
                    <circle
                      cx="22"
                      cy="17"
                      r="8"
                      stroke="white"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M6 40c0-8.8 7.2-16 16-16s16 7.2 16 16"
                      stroke="white"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <p className="text-white/40 text-[13px] font-medium tracking-[0.15em] uppercase mb-3">
                  Bem-vindo
                </p>
                <p className="text-white/45 text-[16px] font-light leading-relaxed">
                  Configure sua conta em poucos passos e comece a usar agora
                  mesmo.
                </p>
              </div>
              <div className="flex flex-col items-center gap-5">
                <div className="flex gap-1.5">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className={`rounded-full ${i === 0 ? "w-5 h-[6px] bg-white" : "w-[6px] h-[6px] bg-white/20"}`}
                    />
                  ))}
                </div>
                <PrimaryBtn label="Começar" onClick={() => goTo("name")} />
                <button
                  onClick={() => router.push("/login")}
                  className="text-[#0a84ff] text-[15px] font-medium active:opacity-60 transition-opacity"
                >
                  Já tenho uma conta
                </button>
              </div>
            </div>
          )}

          {/* ══════ NAME ══════ */}
          {step === "name" && (
            <div className={`flex flex-col flex-1 ${slide}`}>
              <BackBtn to="welcome" goTo={goTo} />
              <div className="flex-1">
                <Dots active={1} />
                <h2 className="text-white text-[32px] font-bold tracking-tight leading-tight mb-3">
                  Qual é o seu nome?
                </h2>
                <p className="text-white/45 text-[15px] font-light leading-relaxed mb-8">
                  Esse nome vai aparecer no seu perfil.
                </p>
                <InputCard
                  label="Nome completo"
                  type="text"
                  value={form.name}
                  placeholder="Ex: Maria Silva"
                  onChange={(v) => setForm((f) => ({ ...f, name: v }))}
                  onBlur={validateName}
                  error={errors.name}
                  autoFocus
                />
              </div>
              <PrimaryBtn
                label="Continuar"
                onClick={() => validateName() && goTo("email")}
                disabled={form.name.trim().length < 2}
              />
            </div>
          )}

          {/* ══════ EMAIL ══════ */}
          {step === "email" && (
            <div className={`flex flex-col flex-1 ${slide}`}>
              <BackBtn to="name" goTo={goTo} />
              <div className="flex-1">
                <Dots active={2} />
                <h2 className="text-white text-[32px] font-bold tracking-tight leading-tight mb-3">
                  Seu endereço de e-mail
                </h2>
                <p className="text-white/45 text-[15px] font-light leading-relaxed mb-8">
                  Você vai usar este e-mail para entrar na sua conta.
                </p>
                <InputCard
                  label="E-mail"
                  type="email"
                  value={form.email}
                  placeholder="Ex: maria@icloud.com"
                  onChange={(v) => setForm((f) => ({ ...f, email: v }))}
                  onBlur={validateEmail}
                  error={errors.email}
                  autoFocus
                />
                <div className="flex items-start gap-2.5 mt-6 px-1">
                  <svg
                    className="shrink-0 mt-0.5 opacity-40"
                    width="15"
                    height="15"
                    viewBox="0 0 15 15"
                    fill="none"
                  >
                    <path
                      d="M7.5 1.5L2 4v4c0 3.3 2.4 5.8 5.5 6.5C10.6 13.8 13 11.3 13 8V4L7.5 1.5z"
                      stroke="white"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <p className="text-white/35 text-[12px] leading-relaxed">
                    Suas informações são protegidas com criptografia de ponta a
                    ponta.
                  </p>
                </div>
              </div>
              <PrimaryBtn
                label="Continuar"
                onClick={() => validateEmail() && goTo("password")}
                disabled={!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)}
              />
            </div>
          )}

          {/* ══════ PASSWORD ══════ */}
          {step === "password" && (
            <div className={`flex flex-col flex-1 ${slide}`}>
              <BackBtn to="email" goTo={goTo} />
              <div className="flex-1 flex flex-col gap-4">
                <Dots active={3} />
                <h2 className="text-white text-[32px] font-bold tracking-tight leading-tight mb-1">
                  Crie uma senha
                </h2>
                <p className="text-white/45 text-[15px] font-light leading-relaxed mb-4">
                  Use no mínimo 8 caracteres. Sua senha é criptografada antes de
                  ser enviada.
                </p>

                {/* Password field */}
                <InputCard
                  label="Senha"
                  type={showPw ? "text" : "password"}
                  value={form.password}
                  placeholder="Mínimo 8 caracteres"
                  onChange={(v) => setForm((f) => ({ ...f, password: v }))}
                  onBlur={validatePassword}
                  error={errors.password}
                  autoFocus
                  suffix={
                    <EyeBtn
                      show={showPw}
                      onToggle={() => setShowPw((s) => !s)}
                    />
                  }
                />

                {/* Strength meter */}
                {form.password.length > 0 && (
                  <div className="px-1">
                    <div className="flex gap-1 mb-1.5">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div
                          key={i}
                          className="flex-1 h-1 rounded-full transition-all duration-300"
                          style={{
                            background:
                              i <= strength.score
                                ? strength.color
                                : "rgba(255,255,255,0.1)",
                          }}
                        />
                      ))}
                    </div>
                    <p
                      className="text-[12px] font-medium"
                      style={{ color: strength.color }}
                    >
                      Senha {strength.label}
                    </p>
                  </div>
                )}

                {/* Confirm field */}
                <InputCard
                  label="Confirmar senha"
                  type={showCPw ? "text" : "password"}
                  value={form.confirmPassword}
                  placeholder="Repita a senha"
                  onChange={(v) =>
                    setForm((f) => ({ ...f, confirmPassword: v }))
                  }
                  onBlur={validatePassword}
                  error={errors.confirmPassword}
                  suffix={
                    <EyeBtn
                      show={showCPw}
                      onToggle={() => setShowCPw((s) => !s)}
                    />
                  }
                />

                {/* Encryption notice */}
                <div className="flex items-start gap-2.5 px-1 mt-1">
                  <svg
                    className="shrink-0 mt-0.5 opacity-40"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0110 0v4" />
                  </svg>
                  <p className="text-white/30 text-[12px] leading-relaxed">
                    Sua senha é convertida em hash SHA-256 no seu dispositivo
                    antes de ser enviada ao servidor, onde é re-criptografada
                    com bcrypt.
                  </p>
                </div>
              </div>

              <PrimaryBtn
                label="Continuar"
                onClick={() =>
                  validatePassword() &&
                  form.password === form.confirmPassword &&
                  goTo("review")
                }
                disabled={
                  form.password.length < 8 ||
                  form.confirmPassword !== form.password
                }
              />
            </div>
          )}

          {/* ══════ REVIEW ══════ */}
          {step === "review" && (
            <div className={`flex flex-col flex-1 ${slide}`}>
              <BackBtn to="password" goTo={goTo} />
              <div className="flex-1">
                <Dots active={4} />
                <h2 className="text-white text-[32px] font-bold tracking-tight leading-tight mb-3">
                  Confirmar dados
                </h2>
                <p className="text-white/45 text-[15px] font-light leading-relaxed mb-8">
                  Verifique as informações antes de criar sua conta.
                </p>

                <div
                  className="rounded-2xl overflow-hidden ring-1 ring-white/[0.14]"
                  style={{ background: "rgba(118,118,128,0.18)" }}
                >
                  {[
                    { label: "Nome", value: form.name, to: "name" as Step },
                    { label: "E-mail", value: form.email, to: "email" as Step },
                    {
                      label: "Senha",
                      value: "••••••••",
                      to: "password" as Step,
                    },
                  ].map((row, i, arr) => (
                    <div
                      key={row.label}
                      className={`px-4 py-4 flex items-center justify-between ${i < arr.length - 1 ? "border-b border-white/[0.08]" : ""}`}
                    >
                      <div className="min-w-0 flex-1 pr-4">
                        <div className="text-white/40 text-[11px] font-semibold tracking-[0.08em] uppercase mb-1">
                          {row.label}
                        </div>
                        <div className="text-white text-[16px] font-medium truncate">
                          {row.value}
                        </div>
                      </div>
                      <button
                        onClick={() => goTo(row.to, "back")}
                        className="text-[#0a84ff] text-[15px] font-medium active:opacity-60 shrink-0"
                      >
                        Editar
                      </button>
                    </div>
                  ))}
                </div>

                <p className="text-white/25 text-[12px] text-center leading-relaxed mt-6">
                  Ao continuar, você concorda com os{" "}
                  <span className="text-[#0a84ff]/80">Termos de Uso</span> e a{" "}
                  <span className="text-[#0a84ff]/80">
                    Política de Privacidade
                  </span>
                  .
                </p>
              </div>
              <PrimaryBtn
                label="Criar conta"
                onClick={handleFinish}
                loading={loading}
              />
            </div>
          )}

          {/* ══════ SUCCESS ══════ */}
          {step === "success" && (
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
                Tudo pronto!
              </h2>
              <p className="text-white/50 text-[17px] font-light leading-relaxed mb-1">
                Olá,{" "}
                <span className="text-white font-medium">
                  {form.name.split(" ")[0]}
                </span>
                !
              </p>
              <p className="text-white/35 text-[15px] font-light mb-14">
                Sua conta foi criada com sucesso.
              </p>
              <div
                className="w-full h-1 rounded-full overflow-hidden"
                style={{ background: "rgba(255,255,255,0.1)" }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    background: "linear-gradient(90deg,#2563eb,#7c3aed)",
                    animation: "progFill 3.2s linear both",
                  }}
                />
              </div>
              <p className="text-white/25 text-[13px] mt-4">
                Redirecionando...
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
