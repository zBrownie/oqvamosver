"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Group, Title } from "./types";
import { Avatar, avatarColor } from "./components/Avatar";
import { GlassCard } from "./components/GlassCard";
import { Badge } from "./components/Badge";
import { PrimaryBtn } from "./components/PrimaryBtn";
import { Modal } from "./components/Modal";
import { IosInput } from "./components/IosInput";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{
    _id: string;
    name: string;
    email: string;
  } | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [activeGroup, setActiveGroup] = useState<Group | null>(null);
  const [activeTab, setActiveTab] = useState<"movies" | "series" | "members">(
    "movies",
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  /* modals */
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showAddTitle, setShowAddTitle] = useState(false);
  const [showEpModal, setShowEpModal] = useState<Title | null>(null);
  const [showInvite, setShowInvite] = useState(false);
  const [showJoinGroup, setShowJoinGroup] = useState(false);

  /* form state */
  const [newGroupName, setNewGroupName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [newTitle, setNewTitle] = useState({
    title: "",
    type: "movie" as "movie" | "series",
    genre: "",
    year: "",
    totalEpisodes: "",
    totalSeasons: "",
  });
  const [epForm, setEpForm] = useState({ season: "1", episode: "1" });
  const [formLoading, setFormLoading] = useState(false);

  /* ── load user & groups ── */
  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    setLoading(true);
    try {
      const [uRes, gRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/groups"),
      ]);
      if (!uRes.ok) {
        // router.push("/login");
        return;
      }
      const uData = await uRes.json();
      const gData = gRes.ok ? await gRes.json() : { groups: [] };
      setUser(uData.user);
      setGroups(gData.groups ?? []);
      if (gData.groups?.length) setActiveGroup(gData.groups[0]);
    } catch {
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }

  async function refreshGroup(id: string) {
    const res = await fetch(`/api/groups/${id}`);
    if (!res.ok) return;
    const data = await res.json();
    setActiveGroup(data.group);
    setGroups((prev) => prev.map((g) => (g._id === id ? data.group : g)));
  }

  /* ── create group ── */
  async function handleCreateGroup() {
    if (!newGroupName.trim()) return;
    setFormLoading(true);
    const res = await fetch("/api/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newGroupName }),
    });
    const data = await res.json();
    if (res.ok) {
      setGroups((prev) => [...prev, data.group]);
      setActiveGroup(data.group);
      setShowCreateGroup(false);
      setNewGroupName("");
    }
    setFormLoading(false);
  }

  /* ── join group ── */
  async function handleJoinGroup() {
    if (!joinCode.trim()) return;
    setFormLoading(true);
    const res = await fetch("/api/groups/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inviteCode: joinCode.trim() }),
    });
    const data = await res.json();
    if (res.ok) {
      setGroups((prev) => [...prev, data.group]);
      setActiveGroup(data.group);
      setShowJoinGroup(false);
      setJoinCode("");
    }
    setFormLoading(false);
  }

  /* ── add title ── */
  async function handleAddTitle() {
    if (!newTitle.title.trim() || !activeGroup) return;
    setFormLoading(true);
    const body: any = {
      title: newTitle.title,
      type: newTitle.type,
      genre: newTitle.genre,
      year: Number(newTitle.year) || undefined,
    };
    if (newTitle.type === "series") {
      body.totalEpisodes = Number(newTitle.totalEpisodes) || 10;
      body.totalSeasons = Number(newTitle.totalSeasons) || 1;
    }
    const res = await fetch(`/api/groups/${activeGroup._id}/titles`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      await refreshGroup(activeGroup._id);
      setShowAddTitle(false);
      setNewTitle({
        title: "",
        type: "movie",
        genre: "",
        year: "",
        totalEpisodes: "",
        totalSeasons: "",
      });
    }
    setFormLoading(false);
  }

  /* ── toggle watched ── */
  async function handleToggleWatched(titleId: string) {
    if (!activeGroup) return;
    await fetch(`/api/groups/${activeGroup._id}/titles/${titleId}/watched`, {
      method: "POST",
    });
    await refreshGroup(activeGroup._id);
  }

  /* ── save episode progress ── */
  async function handleSaveEpisode() {
    if (!activeGroup || !showEpModal) return;
    setFormLoading(true);
    await fetch(
      `/api/groups/${activeGroup._id}/titles/${showEpModal._id}/progress`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          season: Number(epForm.season),
          episode: Number(epForm.episode),
        }),
      },
    );
    await refreshGroup(activeGroup._id);
    setShowEpModal(null);
    setFormLoading(false);
  }

  /* ── helpers ── */
  const myId = user?._id ?? "";
  const didWatch = (t: Title) => t.watchedBy.some((w) => w.userId === myId);
  const myProgress = (t: Title) =>
    t.episodeProgress.find((p) => p.userId === myId);

  const titles = activeGroup?.titles ?? [];
  const movies = titles.filter((t) => t.type === "movie");
  const series = titles.filter((t) => t.type === "series");

  /* ── Loading ── */
  if (loading)
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background: "linear-gradient(160deg,#0d0d1a,#0e1628,#0a1020)",
        }}
      >
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg,#2563eb,#7c3aed)",
              boxShadow: "0 8px 30px rgba(124,58,237,0.4)",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 14 14" fill="none">
              <path
                d="M2 7l4 4 6-7"
                stroke="white"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full bg-white/40"
                style={{
                  animation: `dot 1.2s ${i * 0.2}s ease-in-out infinite`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
        *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
        html,body { height:100%; }
        body { font-family:'DM Sans',-apple-system,sans-serif; background:#0d0d1a; color:#f0ede6; overflow-x:hidden; }
        input,select { font-family:inherit; }
        input:focus,select:focus { outline:none; }
        input::placeholder { color:rgba(255,255,255,0.22); }
        ::-webkit-scrollbar { width:4px; height:4px; }
        ::-webkit-scrollbar-track { background:transparent; }
        ::-webkit-scrollbar-thumb { background:rgba(255,255,255,0.1); border-radius:99px; }
        @keyframes dot {
          0%,80%,100% { transform:scale(0.6); opacity:.35; }
          40%          { transform:scale(1);   opacity:1;   }
        }
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(12px); }
          to   { opacity:1; transform:translateY(0); }
        }
        .fade-up { animation: fadeUp 0.35s cubic-bezier(0.22,1,0.36,1) both; }
        .row-card {
          transition: background 0.18s;
        }
        .row-card:hover { background: rgba(255,255,255,0.055) !important; }
        .tab-active {
          background: rgba(255,255,255,0.09);
          color: white;
        }
        .sidebar-item {
          transition: background 0.15s, color 0.15s;
        }
        .sidebar-item:hover { background: rgba(255,255,255,0.06); }
        .sidebar-item.active { background: rgba(124,58,237,0.18); border-color: rgba(124,58,237,0.3) !important; }
      `}</style>

      {/* ── Ambient blobs ── */}
      <div
        className="fixed inset-0 pointer-events-none overflow-hidden"
        style={{ zIndex: 0 }}
      >
        <div
          className="absolute -top-48 -left-32 w-[560px] h-[560px] rounded-full opacity-[0.12] blur-[100px]"
          style={{ background: "radial-gradient(circle,#7c3aed,transparent)" }}
        />
        <div
          className="absolute -bottom-40 -right-24 w-[480px] h-[480px] rounded-full opacity-[0.09] blur-[90px]"
          style={{ background: "radial-gradient(circle,#1d4ed8,transparent)" }}
        />
      </div>

      <div
        className="relative z-10 flex h-screen overflow-hidden"
        style={{
          background:
            "linear-gradient(160deg,#0d0d1a 0%,#0e1628 45%,#0a1020 100%)",
        }}
      >
        {/* ══════ SIDEBAR ══════ */}
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 lg:hidden"
            style={{
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(4px)",
            }}
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <aside
          className={`fixed lg:relative z-40 lg:z-auto flex flex-col h-full w-[260px] shrink-0 border-r transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
          style={{
            background: "rgba(10,14,24,0.95)",
            borderColor: "rgba(255,255,255,0.07)",
          }}
        >
          {/* Logo */}
          <div
            className="flex items-center gap-2.5 px-5 h-[60px] border-b shrink-0"
            style={{ borderColor: "rgba(255,255,255,0.07)" }}
          ></div>

          {/* User info */}
          {user && (
            <div
              className="flex items-center gap-3 px-5 py-4 border-b"
              style={{ borderColor: "rgba(255,255,255,0.07)" }}
            >
              <Avatar name={user.name} index={0} size="md" />
              <div className="min-w-0">
                <p className="text-white font-medium text-[14px] truncate">
                  {user.name}
                </p>
                <p className="text-white/35 text-[12px] truncate">
                  {user.email}
                </p>
              </div>
            </div>
          )}

          {/* Groups list */}
          <div className="flex-1 overflow-y-auto px-3 py-3">
            <div className="flex items-center justify-between px-2 mb-2">
              <span className="text-white/30 text-[11px] font-semibold tracking-widest uppercase">
                Meus grupos
              </span>
            </div>

            {groups.length === 0 && (
              <p className="text-white/25 text-[13px] px-2 py-3">
                Nenhum grupo ainda
              </p>
            )}

            {groups.map((g, i) => (
              <button
                key={g._id}
                onClick={() => {
                  setActiveGroup(g);
                  setSidebarOpen(false);
                }}
                className={`sidebar-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 border text-left ${activeGroup?._id === g._id ? "active" : "border-transparent"}`}
              >
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-[16px] shrink-0"
                  style={{
                    background: `${avatarColor(i)}22`,
                    border: `1px solid ${avatarColor(i)}33`,
                  }}
                >
                  🎬
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-white text-[13px] font-medium truncate">
                    {g.name}
                  </p>
                  <p className="text-white/30 text-[11px]">
                    {g.members.length} membro{g.members.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Sidebar actions */}
          <div
            className="px-3 py-3 border-t space-y-1.5"
            style={{ borderColor: "rgba(255,255,255,0.07)" }}
          >
            <button
              onClick={() => setShowCreateGroup(true)}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-white/60 hover:text-white hover:bg-white/5 transition-colors"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="16" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
              <span className="text-[13px] font-medium">Criar grupo</span>
            </button>
            <button
              onClick={() => setShowJoinGroup(true)}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-white/60 hover:text-white hover:bg-white/5 transition-colors"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 3h6v6M10 14L21 3M9 21H3v-6M3 21l7-7" />
              </svg>
              <span className="text-[13px] font-medium">Entrar em grupo</span>
            </button>
            <button
              onClick={() => {
                router.push("/");
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              <span className="text-[13px]">Início</span>
            </button>
          </div>
        </aside>

        {/* ══════ MAIN ══════ */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top bar */}
          <header
            className="flex items-center gap-3 px-4 sm:px-6 h-[60px] border-b shrink-0"
            style={{
              borderColor: "rgba(255,255,255,0.07)",
              background: "rgba(10,14,24,0.6)",
              backdropFilter: "blur(12px)",
            }}
          >
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-white/50 hover:text-white/80 transition-colors"
              style={{ background: "rgba(255,255,255,0.06)" }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <line x1="3" y1="8" x2="21" y2="8" />
                <line x1="3" y1="16" x2="21" y2="16" />
              </svg>
            </button>

            <div className="flex-1 min-w-0">
              <h1
                className="text-white font-bold text-[17px] truncate"
                style={{ fontFamily: "'Syne',sans-serif" }}
              >
                {activeGroup ? activeGroup.name : "Dashboard"}
              </h1>
              {activeGroup && (
                <p className="text-white/35 text-[12px]">
                  {activeGroup.members.length} membros · {titles.length} títulos
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              {activeGroup && (
                <>
                  <button
                    onClick={() => setShowInvite(true)}
                    className="hidden sm:flex items-center gap-1.5 text-[13px] font-medium rounded-xl transition-colors text-white/60 hover:text-white/90"
                    style={{
                      padding: "7px 14px",
                      background: "rgba(255,255,255,0.07)",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
                    </svg>
                    Convidar
                  </button>
                  <button
                    onClick={() => setShowAddTitle(true)}
                    className="flex items-center gap-1.5 text-[13px] font-semibold rounded-xl text-white"
                    style={{
                      padding: "7px 14px",
                      background: "linear-gradient(135deg,#2563eb,#7c3aed)",
                      boxShadow: "0 4px 16px rgba(124,58,237,0.35)",
                      fontFamily: "'Syne',sans-serif",
                    }}
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    >
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    <span className="hidden sm:inline">Adicionar</span>
                  </button>
                </>
              )}
            </div>
          </header>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {!activeGroup ? (
              /* ── Empty state ── */
              <div className="flex flex-col items-center justify-center h-full px-6 text-center gap-5">
                <div
                  className="w-20 h-20 rounded-3xl flex items-center justify-center text-4xl"
                  style={{
                    background: "rgba(124,58,237,0.1)",
                    border: "1px solid rgba(124,58,237,0.2)",
                  }}
                >
                  🎬
                </div>
                <div>
                  <h2
                    className="text-white font-bold text-[22px] mb-2"
                    style={{ fontFamily: "'Syne',sans-serif" }}
                  >
                    Nenhum grupo ainda
                  </h2>
                  <p className="text-white/40 text-[15px] font-light">
                    Crie um grupo ou entre em um existente para começar.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => setShowCreateGroup(true)}
                    className="font-semibold text-[15px] rounded-2xl text-white"
                    style={{
                      padding: "13px 28px",
                      background: "linear-gradient(135deg,#2563eb,#7c3aed)",
                      boxShadow: "0 6px 24px rgba(124,58,237,0.4)",
                      fontFamily: "'Syne',sans-serif",
                    }}
                  >
                    Criar grupo
                  </button>
                  <button
                    onClick={() => setShowJoinGroup(true)}
                    className="font-medium text-[15px] rounded-2xl text-white/70"
                    style={{
                      padding: "13px 28px",
                      background: "rgba(255,255,255,0.07)",
                      border: "1px solid rgba(255,255,255,0.12)",
                    }}
                  >
                    Entrar em grupo
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 sm:p-6 fade-up">
                {/* Tabs */}
                <div
                  className="flex gap-1 p-1 rounded-2xl w-fit mb-6"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.07)",
                  }}
                >
                  {(["movies", "series", "members"] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`text-[13px] font-medium px-5 py-2 rounded-xl transition-all ${activeTab === tab ? "tab-active" : "text-white/40 hover:text-white/70"}`}
                    >
                      {tab === "movies"
                        ? `🎬 Filmes (${movies.length})`
                        : tab === "series"
                          ? `📺 Séries (${series.length})`
                          : `👥 Membros (${activeGroup.members.length})`}
                    </button>
                  ))}
                </div>

                {/* ── MOVIES ── */}
                {activeTab === "movies" && (
                  <div className="space-y-3">
                    {movies.length === 0 && (
                      <GlassCard className="p-10 text-center">
                        <p className="text-4xl mb-3">🎬</p>
                        <p className="text-white/40 text-[15px]">
                          Nenhum filme na lista ainda.
                        </p>
                        <button
                          onClick={() => setShowAddTitle(true)}
                          className="mt-4 text-[13px] font-medium text-violet-400 hover:text-violet-300 transition-colors"
                        >
                          + Adicionar filme
                        </button>
                      </GlassCard>
                    )}
                    {movies.map((m) => {
                      const watched = didWatch(m);
                      const watchers = activeGroup.members.filter((mb) =>
                        m.watchedBy.some((w) => w.userId === mb._id),
                      );
                      return (
                        <div
                          key={m._id}
                          className="row-card rounded-2xl p-4 sm:p-5 flex items-center gap-4"
                          style={{
                            background: "rgba(255,255,255,0.04)",
                            border: "1px solid rgba(255,255,255,0.07)",
                          }}
                        >
                          {/* Poster */}
                          <div
                            className="w-12 h-16 sm:w-14 sm:h-20 rounded-xl shrink-0 flex items-center justify-center text-2xl"
                            style={{
                              background:
                                "linear-gradient(135deg,rgba(124,58,237,0.3),rgba(37,99,235,0.3))",
                              border: "1px solid rgba(255,255,255,0.08)",
                            }}
                          >
                            🎬
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 flex-wrap">
                              <div>
                                <p className="text-white font-semibold text-[15px] sm:text-[16px]">
                                  {m.title}
                                </p>
                                <p className="text-white/35 text-[12px] mt-0.5">
                                  {[m.genre, m.year]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </p>
                              </div>
                              <Badge color={watched ? "green" : "violet"}>
                                {watched ? "✓ Assistido" : "○ Pendente"}
                              </Badge>
                            </div>

                            <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
                              {/* Who watched */}
                              <div className="flex items-center gap-2">
                                <div className="flex -space-x-1.5">
                                  {activeGroup.members.map((mb, idx) => {
                                    const saw = m.watchedBy.some(
                                      (w) => w.userId === mb._id,
                                    );
                                    return (
                                      <div
                                        key={mb._id}
                                        className="w-5 h-5 rounded-full border flex items-center justify-center text-[9px] font-bold text-white"
                                        style={{
                                          borderColor: "rgba(13,18,30,1)",
                                          background: saw
                                            ? avatarColor(idx)
                                            : "rgba(255,255,255,0.1)",
                                          opacity: saw ? 1 : 0.4,
                                        }}
                                      >
                                        {mb.name[0]}
                                      </div>
                                    );
                                  })}
                                </div>
                                <span className="text-white/30 text-[11px]">
                                  {watchers.length}/{activeGroup.members.length}{" "}
                                  viram
                                </span>
                              </div>

                              {/* Toggle watched */}
                              <button
                                onClick={() => handleToggleWatched(m._id)}
                                className="text-[12px] font-medium rounded-xl transition-all active:scale-95"
                                style={{
                                  padding: "5px 14px",
                                  background: watched
                                    ? "rgba(5,150,105,0.15)"
                                    : "rgba(124,58,237,0.15)",
                                  border: watched
                                    ? "1px solid rgba(5,150,105,0.3)"
                                    : "1px solid rgba(124,58,237,0.3)",
                                  color: watched
                                    ? "#34d399"
                                    : "rgba(167,139,250,0.9)",
                                }}
                              >
                                {watched ? "Desmarcar" : "Marcar como visto"}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* ── SERIES ── */}
                {activeTab === "series" && (
                  <div className="space-y-3">
                    {series.length === 0 && (
                      <GlassCard className="p-10 text-center">
                        <p className="text-4xl mb-3">📺</p>
                        <p className="text-white/40 text-[15px]">
                          Nenhuma série na lista ainda.
                        </p>
                        <button
                          onClick={() => setShowAddTitle(true)}
                          className="mt-4 text-[13px] font-medium text-violet-400 hover:text-violet-300 transition-colors"
                        >
                          + Adicionar série
                        </button>
                      </GlassCard>
                    )}
                    {series.map((s) => {
                      const prog = myProgress(s);
                      const pct = prog
                        ? Math.round(
                            (prog.episode / (s.totalEpisodes || 10)) * 100,
                          )
                        : 0;
                      const done = didWatch(s);
                      const watchers = activeGroup.members.filter((mb) =>
                        s.watchedBy.some((w) => w.userId === mb._id),
                      );
                      return (
                        <div
                          key={s._id}
                          className="row-card rounded-2xl p-4 sm:p-5"
                          style={{
                            background: "rgba(255,255,255,0.04)",
                            border: "1px solid rgba(255,255,255,0.07)",
                          }}
                        >
                          <div className="flex items-start gap-4">
                            <div
                              className="w-12 h-16 sm:w-14 sm:h-20 rounded-xl shrink-0 flex items-center justify-center text-2xl"
                              style={{
                                background:
                                  "linear-gradient(135deg,rgba(219,39,119,0.3),rgba(124,58,237,0.3))",
                                border: "1px solid rgba(255,255,255,0.08)",
                              }}
                            >
                              📺
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 flex-wrap mb-2">
                                <div>
                                  <p className="text-white font-semibold text-[15px] sm:text-[16px]">
                                    {s.title}
                                  </p>
                                  <p className="text-white/35 text-[12px] mt-0.5">
                                    {[
                                      s.genre,
                                      s.year,
                                      s.totalSeasons
                                        ? `${s.totalSeasons} temp.`
                                        : null,
                                    ]
                                      .filter(Boolean)
                                      .join(" · ")}
                                  </p>
                                </div>
                                <Badge
                                  color={
                                    done ? "green" : prog ? "blue" : "violet"
                                  }
                                >
                                  {done
                                    ? "✓ Concluído"
                                    : prog
                                      ? `T${prog.season} E${prog.episode}`
                                      : "○ Não iniciado"}
                                </Badge>
                              </div>

                              {/* Progress bar */}
                              {prog && !done && (
                                <div className="mb-3">
                                  <div
                                    className="h-1.5 rounded-full overflow-hidden mb-1"
                                    style={{
                                      background: "rgba(255,255,255,0.08)",
                                    }}
                                  >
                                    <div
                                      className="h-full rounded-full transition-all duration-500"
                                      style={{
                                        width: `${pct}%`,
                                        background:
                                          "linear-gradient(90deg,#60a5fa,#7c3aed)",
                                      }}
                                    />
                                  </div>
                                  <p className="text-white/25 text-[11px]">
                                    Ep {prog.episode} de {s.totalEpisodes} ·{" "}
                                    {pct}%
                                  </p>
                                </div>
                              )}

                              <div className="flex items-center justify-between flex-wrap gap-2">
                                <div className="flex items-center gap-2">
                                  <div className="flex -space-x-1.5">
                                    {activeGroup.members.map((mb, idx) => {
                                      const saw = s.watchedBy.some(
                                        (w) => w.userId === mb._id,
                                      );
                                      return (
                                        <div
                                          key={mb._id}
                                          className="w-5 h-5 rounded-full border flex items-center justify-center text-[9px] font-bold text-white"
                                          style={{
                                            borderColor: "rgba(13,18,30,1)",
                                            background: saw
                                              ? avatarColor(idx)
                                              : "rgba(255,255,255,0.1)",
                                            opacity: saw ? 1 : 0.4,
                                          }}
                                        >
                                          {mb.name[0]}
                                        </div>
                                      );
                                    })}
                                  </div>
                                  <span className="text-white/30 text-[11px]">
                                    {watchers.length} concluíram
                                  </span>
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => {
                                      setShowEpModal(s);
                                      setEpForm({
                                        season: String(prog?.season || 1),
                                        episode: String(prog?.episode || 1),
                                      });
                                    }}
                                    className="text-[12px] font-medium rounded-xl transition-all active:scale-95"
                                    style={{
                                      padding: "5px 14px",
                                      background: "rgba(37,99,235,0.15)",
                                      border: "1px solid rgba(37,99,235,0.3)",
                                      color: "#60a5fa",
                                    }}
                                  >
                                    Atualizar episódio
                                  </button>
                                  <button
                                    onClick={() => handleToggleWatched(s._id)}
                                    className="text-[12px] font-medium rounded-xl transition-all active:scale-95"
                                    style={{
                                      padding: "5px 14px",
                                      background: done
                                        ? "rgba(5,150,105,0.15)"
                                        : "rgba(124,58,237,0.15)",
                                      border: done
                                        ? "1px solid rgba(5,150,105,0.3)"
                                        : "1px solid rgba(124,58,237,0.3)",
                                      color: done
                                        ? "#34d399"
                                        : "rgba(167,139,250,0.9)",
                                    }}
                                  >
                                    {done ? "Desmarcar" : "Concluir"}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* ── MEMBERS ── */}
                {activeTab === "members" && (
                  <div className="space-y-3">
                    <GlassCard className="overflow-hidden">
                      {activeGroup.members.map((m, idx) => (
                        <div
                          key={m._id}
                          className={`row-card flex items-center gap-4 px-5 py-4 ${idx < activeGroup.members.length - 1 ? "border-b" : ""}`}
                          style={{ borderColor: "rgba(255,255,255,0.06)" }}
                        >
                          <Avatar name={m.name} index={idx} size="md" />
                          <div className="flex-1 min-w-0">
                            <p className="text-white font-medium text-[15px]">
                              {m.name}{" "}
                              {m._id === myId && (
                                <span className="text-[12px] font-normal text-white/30 ml-1">
                                  (você)
                                </span>
                              )}
                            </p>
                            <p className="text-white/35 text-[13px] truncate">
                              {m.email}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-white/50 text-[12px]">
                              {
                                titles.filter((t) =>
                                  t.watchedBy.some((w) => w.userId === m._id),
                                ).length
                              }{" "}
                              assistidos
                            </p>
                            <p className="text-white/25 text-[11px]">
                              de {titles.length} títulos
                            </p>
                          </div>
                        </div>
                      ))}
                    </GlassCard>

                    {/* Invite */}
                    <button
                      onClick={() => setShowInvite(true)}
                      className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl text-[14px] font-medium text-white/50 hover:text-white/80 transition-colors"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        border: "1px dashed rgba(255,255,255,0.1)",
                      }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                        <circle cx="8.5" cy="7" r="4" />
                        <line x1="20" y1="8" x2="20" y2="14" />
                        <line x1="23" y1="11" x2="17" y2="11" />
                      </svg>
                      Convidar membro
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* ══════ MODALS ══════ */}

      {/* Create Group */}
      <Modal
        open={showCreateGroup}
        onClose={() => setShowCreateGroup(false)}
        title="Criar novo grupo"
      >
        <div className="space-y-4">
          <IosInput
            label="Nome do grupo"
            value={newGroupName}
            onChange={setNewGroupName}
            placeholder="Ex: Cinema da Turma"
          />
          <PrimaryBtn
            label="Criar grupo"
            onClick={handleCreateGroup}
            loading={formLoading}
            disabled={!newGroupName.trim()}
            full
          />
        </div>
      </Modal>

      {/* Join Group */}
      <Modal
        open={showJoinGroup}
        onClose={() => setShowJoinGroup(false)}
        title="Entrar em grupo"
      >
        <div className="space-y-4">
          <IosInput
            label="Código de convite"
            value={joinCode}
            onChange={setJoinCode}
            placeholder="Cole o código aqui"
          />
          <PrimaryBtn
            label="Entrar no grupo"
            onClick={handleJoinGroup}
            loading={formLoading}
            disabled={!joinCode.trim()}
            full
          />
        </div>
      </Modal>

      {/* Invite Link */}
      <Modal
        open={showInvite}
        onClose={() => setShowInvite(false)}
        title="Convidar membros"
      >
        <div className="space-y-4">
          <p className="text-white/45 text-[14px]">
            Compartilhe o código abaixo com quem deseja convidar para{" "}
            <strong className="text-white">{activeGroup?.name}</strong>.
          </p>
          <div
            className="flex items-center gap-3 p-4 rounded-2xl"
            style={{
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <code className="flex-1 text-violet-300 text-[16px] font-mono tracking-widest">
              {activeGroup?.inviteCode}
            </code>
            <button
              onClick={() =>
                navigator.clipboard.writeText(activeGroup?.inviteCode ?? "")
              }
              className="text-[12px] font-medium rounded-lg px-3 py-1.5 transition-colors text-white/60 hover:text-white"
              style={{ background: "rgba(255,255,255,0.08)" }}
            >
              Copiar
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Title */}
      <Modal
        open={showAddTitle}
        onClose={() => setShowAddTitle(false)}
        title="Adicionar título"
      >
        <div className="space-y-3">
          <IosInput
            label="Título"
            value={newTitle.title}
            onChange={(v) => setNewTitle((p) => ({ ...p, title: v }))}
            placeholder="Nome do filme ou série"
          />

          {/* Type toggle */}
          <div className="flex gap-2">
            {(["movie", "series"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setNewTitle((p) => ({ ...p, type: t }))}
                className="flex-1 py-3 rounded-2xl text-[14px] font-medium transition-all"
                style={{
                  background:
                    newTitle.type === t
                      ? "linear-gradient(135deg,#2563eb,#7c3aed)"
                      : "rgba(255,255,255,0.07)",
                  color:
                    newTitle.type === t ? "white" : "rgba(255,255,255,0.45)",
                  border:
                    newTitle.type === t
                      ? "none"
                      : "1px solid rgba(255,255,255,0.1)",
                }}
              >
                {t === "movie" ? "🎬 Filme" : "📺 Série"}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <IosInput
              label="Gênero"
              value={newTitle.genre}
              onChange={(v) => setNewTitle((p) => ({ ...p, genre: v }))}
              placeholder="Drama, Comédia..."
            />
            <IosInput
              label="Ano"
              value={newTitle.year}
              onChange={(v) => setNewTitle((p) => ({ ...p, year: v }))}
              placeholder="2024"
              type="number"
            />
          </div>

          {newTitle.type === "series" && (
            <div className="grid grid-cols-2 gap-3">
              <IosInput
                label="Nº episódios"
                value={newTitle.totalEpisodes}
                onChange={(v) =>
                  setNewTitle((p) => ({ ...p, totalEpisodes: v }))
                }
                placeholder="10"
                type="number"
              />
              <IosInput
                label="Nº temporadas"
                value={newTitle.totalSeasons}
                onChange={(v) =>
                  setNewTitle((p) => ({ ...p, totalSeasons: v }))
                }
                placeholder="1"
                type="number"
              />
            </div>
          )}

          <PrimaryBtn
            label="Adicionar"
            onClick={handleAddTitle}
            loading={formLoading}
            disabled={!newTitle.title.trim()}
            full
          />
        </div>
      </Modal>

      {/* Episode Progress */}
      <Modal
        open={!!showEpModal}
        onClose={() => setShowEpModal(null)}
        title={`Progresso — ${showEpModal?.title}`}
      >
        <div className="space-y-4">
          <p className="text-white/40 text-[14px]">
            Atualize em qual temporada e episódio você está.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <IosInput
              label="Temporada"
              value={epForm.season}
              onChange={(v) => setEpForm((p) => ({ ...p, season: v }))}
              type="number"
              placeholder="1"
            />
            <IosInput
              label="Episódio"
              value={epForm.episode}
              onChange={(v) => setEpForm((p) => ({ ...p, episode: v }))}
              type="number"
              placeholder="1"
            />
          </div>
          {showEpModal && (
            <p className="text-white/30 text-[12px] text-center">
              Total: {showEpModal.totalEpisodes} ep · {showEpModal.totalSeasons}{" "}
              temp.
            </p>
          )}
          <PrimaryBtn
            label="Salvar progresso"
            onClick={handleSaveEpisode}
            loading={formLoading}
            full
          />
        </div>
      </Modal>
    </>
  );
}
