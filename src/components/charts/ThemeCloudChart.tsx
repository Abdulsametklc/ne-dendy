import type { ThemeFrequencyItem } from "../../data/selectors/surveySelectors";
import { getThemeDisplayName } from "../../data/constants/surveyMapping";

interface ThemeCloudChartProps {
  themes: ThemeFrequencyItem[];
}

export function ThemeCloudChart({ themes }: ThemeCloudChartProps) {
  if (!themes || themes.length === 0) {
    return <p style={{ textAlign: "center", color: "var(--text-secondary)" }}>Tema verisi yok</p>;
  }

  const maxCount = Math.max(...themes.map((t) => t.count), 1);
  const minCount = Math.min(...themes.map((t) => t.count), 1);

  const getSize = (count: number): string => {
    const ratio = (count - minCount) / (maxCount - minCount);
    if (ratio > 0.7) return "1.4rem";
    if (ratio > 0.5) return "1.2rem";
    if (ratio > 0.3) return "1rem";
    if (ratio > 0.1) return "0.9rem";
    return "0.8rem";
  };

  const getColor = (severity: number): string => {
    if (severity > 0.6) return "#dc3545";
    if (severity > 0.3) return "#fd7e14";
    return "#0d6efd";
  };

  return (
    <div className="theme-cloud">
      <div className="cloud-container">
        {themes.slice(0, 20).map((theme) => (
          <span
            key={theme.theme}
            className="theme-tag"
            style={{
              fontSize: getSize(theme.count),
              color: getColor(theme.avgSeverity),
              fontWeight: theme.count > maxCount * 0.5 ? 600 : 400
            }}
            title={`${theme.count} yanıt | Ortalama Ciddiyet: ${theme.avgSeverity.toFixed(2)}`}
          >
            {getThemeDisplayName(theme.theme)}
          </span>
        ))}
      </div>
      <p style={{ fontSize: "0.75rem", marginTop: "1rem", color: "var(--text-secondary)", textAlign: "center" }}>
        Koyu renkler yüksek ciddiyet • Büyük metin sık görülen tema
      </p>
    </div>
  );
}
