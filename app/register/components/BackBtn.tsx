import { Step } from "../types";

export function BackBtn({
  to,
  goTo,
  label = "Voltar",
}: {
  to: Step;
  label?: string;
  goTo(next: Step, direction?: "forward" | "back"): void;
}) {
  return (
    <button
      onClick={() => goTo(to, "back")}
      className="flex items-center gap-1 text-[#0a84ff] text-[17px] active:opacity-60 transition-opacity w-fit mb-8 -ml-1"
    >
      <svg width="9" height="16" viewBox="0 0 9 16" fill="none">
        <path
          d="M7.5 1L1 8L7.5 15"
          stroke="#0a84ff"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {label}
    </button>
  );
}
