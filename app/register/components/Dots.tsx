export function Dots({ active }: { active: number }) {
  return (
    <div className="flex items-center gap-1.5 mb-10">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className={`rounded-full transition-all duration-300 ${
            i === active
              ? "w-5 h-[6px] bg-white"
              : i < active
                ? "w-[6px] h-[6px] bg-white/50"
                : "w-[6px] h-[6px] bg-white/20"
          }`}
        />
      ))}
    </div>
  );
}
