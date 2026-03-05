export function PrimaryBtn({
  label,
  onClick,
  disabled,
  loading: isLoading,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || isLoading}
      className="w-full py-[17px] rounded-2xl text-white text-[17px] font-semibold flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98]"
      style={{
        background:
          disabled || isLoading
            ? "rgba(255,255,255,0.1)"
            : "linear-gradient(135deg,#2563eb,#7c3aed)",
        boxShadow:
          disabled || isLoading ? "none" : "0 8px 30px rgba(124,58,237,0.4)",
      }}
    >
      {isLoading ? (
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
        label
      )}
    </button>
  );
}
