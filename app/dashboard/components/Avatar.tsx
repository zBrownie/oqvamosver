const AVATAR_COLORS = [
  "#7c3aed",
  "#2563eb",
  "#db2777",
  "#059669",
  "#d97706",
  "#0891b2",
  "#7c3aed",
];
export const avatarColor = (i: number) =>
  AVATAR_COLORS[i % AVATAR_COLORS.length];

export function Avatar({
  name,
  index,
  size = "sm",
}: {
  name: string;
  index: number;
  size?: "sm" | "md" | "lg";
}) {
  const s =
    size === "lg"
      ? "w-10 h-10 text-[15px]"
      : size === "md"
        ? "w-8 h-8 text-[13px]"
        : "w-6 h-6 text-[10px]";
  return (
    <div
      className={`${s} rounded-full flex items-center justify-center font-semibold text-white shrink-0`}
      style={{ background: avatarColor(index) }}
    >
      {name[0].toUpperCase()}
    </div>
  );
}
