export function InputCard({
  label,
  type,
  value,
  placeholder,
  onChange,
  onBlur,
  error,
  autoFocus,
  suffix,
}: {
  label: string;
  type: string;
  value: string;
  placeholder: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  error?: string;
  autoFocus?: boolean;
  suffix?: React.ReactNode;
}) {
  return (
    <div className="w-full">
      <div
        className={`rounded-2xl overflow-hidden transition-all duration-200 ${error ? "ring-2 ring-red-500/50" : "ring-1 ring-white/[0.14]"}`}
        style={{ background: "rgba(118,118,128,0.24)" }}
      >
        <div className="px-4 pt-3 pb-0.5">
          <span className="text-white/50 text-[11px] font-semibold tracking-[0.08em] uppercase">
            {label}
          </span>
        </div>
        <div className="flex items-center">
          <input
            type={type}
            autoFocus={autoFocus}
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            className="flex-1 bg-transparent px-4 pb-3 pt-0.5 text-white text-[17px] font-light placeholder:text-white/25 outline-none caret-[#0a84ff]"
          />
          {suffix && <div className="pr-3 pb-1">{suffix}</div>}
        </div>
      </div>
      {error && (
        <div className="flex items-center gap-1.5 mt-2 px-1">
          <div className="w-3.5 h-3.5 rounded-full bg-red-500 flex items-center justify-center shrink-0">
            <span className="text-white text-[9px] font-bold leading-none">
              !
            </span>
          </div>
          <span className="text-red-400 text-[13px] font-light">{error}</span>
        </div>
      )}
    </div>
  );
}
