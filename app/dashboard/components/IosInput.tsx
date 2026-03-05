export function IosInput({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        background: "rgba(118,118,128,0.22)",
        border: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <div className="px-4 pt-3 pb-0.5">
        <span className="text-white/40 text-[11px] font-semibold tracking-[0.08em] uppercase">
          {label}
        </span>
      </div>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent px-4 pb-3 pt-0.5 text-white text-[16px] font-light outline-none caret-[#7c3aed]"
        style={{ fontFamily: "-apple-system,'Helvetica Neue',sans-serif" }}
      />
    </div>
  );
}
