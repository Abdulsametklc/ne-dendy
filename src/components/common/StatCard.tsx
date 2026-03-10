interface StatCardProps {
  label: string;
  value: string | number;
  format?: (v: number) => string;
  variant?: "default" | "warning" | "danger";
}

export function StatCard({
  label,
  value,
  format,
  variant = "default"
}: StatCardProps) {
  const displayValue =
    typeof value === "number" && format ? format(value) : value;

  return (
    <article className={`stat-card stat-card--${variant}`}>
      <h3>{label}</h3>
      <p>{displayValue}</p>
    </article>
  );
}
