export function GlassCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl ${className}`}
      style={{
        background: "rgba(118,118,128,0.13)",
        border: "1px solid rgba(255,255,255,0.09)",
      }}
    >
      {children}
    </div>
  );
}
