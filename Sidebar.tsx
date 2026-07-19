interface Props {
  label: string;
  value: number | string;
  accent?: "brand" | "sage" | "rose" | "amber";
  hint?: string;
}

const ACCENT: Record<string, string> = {
  brand: "bg-brand-50 text-brand-600 dark:bg-ink-700 dark:text-brand-200",
  sage: "bg-sage-50 text-sage-600 dark:bg-ink-700 dark:text-sage-300",
  rose: "bg-rose-50 text-rose-500 dark:bg-ink-700 dark:text-rose-300",
  amber: "bg-amber-50 text-amber-600 dark:bg-ink-700 dark:text-amber-300",
};

const StatCard = ({ label, value, accent = "brand", hint }: Props) => {
  return (
    <div className="card flex flex-col gap-3 p-5">
      <div className="flex items-center justify-between">
        <p className="label-eyebrow">{label}</p>
        <span className={`h-2.5 w-2.5 rounded-full ${ACCENT[accent].split(" ")[0]}`} />
      </div>
      <p className="font-display text-3xl font-semibold text-ink-900 dark:text-white">{value}</p>
      {hint && <p className="text-xs text-ink-400">{hint}</p>}
    </div>
  );
};

export default StatCard;
