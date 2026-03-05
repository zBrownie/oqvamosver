export function Badge({
  children,
  color = "violet",
}: {
  children: React.ReactNode;
  color?: "violet" | "green" | "blue" | "red";
}) {
  const map = {
    violet: {
      bg: "rgba(124,58,237,0.15)",
      border: "rgba(124,58,237,0.3)",
      text: "rgba(167,139,250,0.9)",
    },
    green: {
      bg: "rgba(5,150,105,0.15)",
      border: "rgba(5,150,105,0.35)",
      text: "#34d399",
    },
    blue: {
      bg: "rgba(37,99,235,0.15)",
      border: "rgba(37,99,235,0.3)",
      text: "#60a5fa",
    },
    red: {
      bg: "rgba(220,38,38,0.15)",
      border: "rgba(220,38,38,0.3)",
      text: "#f87171",
    },
  };
  const c = map[color];
  return (
    <span
      className="text-[11px] font-medium px-2.5 py-1 rounded-lg"
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        color: c.text,
      }}
    >
      {children}
    </span>
  );
}
