export function PrimaryBtn({
  label,
  onClick,
  loading,
  disabled,
  full,
}: {
  label: React.ReactNode;
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
  full?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`${full ? "w-full" : ""} font-semibold text-[15px] rounded-2xl text-white flex items-center justify-center gap-2 transition-all active:scale-[0.98]`}
      style={{
        padding: "14px 24px",
        background:
          disabled || loading
            ? "rgba(255,255,255,0.1)"
            : "linear-gradient(135deg,#2563eb,#7c3aed)",
        boxShadow:
          disabled || loading ? "none" : "0 6px 24px rgba(124,58,237,0.4)",
        fontFamily: "'Syne',sans-serif",
      }}
    >
      {loading ? (
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-white"
              style={{ animation: `dot 1.2s ${i * 0.2}s ease-in-out infinite` }}
            />
          ))}
        </div>
      ) : (
        label
      )}
    </button>
  );
}
