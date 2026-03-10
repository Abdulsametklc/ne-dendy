import type { ThemeSentimentHeatRow } from "../../data/selectors/surveySelectors";
import { getThemeDisplayName } from "../../data/constants/surveyMapping";

interface ThemeSentimentHeatmapProps {
  rows: ThemeSentimentHeatRow[];
}

function intensityStyle(value: number, maxValue: number, color: "positive" | "neutral" | "negative") {
  const ratio = maxValue > 0 ? value / maxValue : 0;

  if (color === "positive") {
    return {
      backgroundColor: `rgba(46, 125, 50, ${0.15 + ratio * 0.45})`,
      fontWeight: value > 0 ? 600 : 400,
      color: ratio > 0.5 ? "white" : "inherit"
    };
  }

  if (color === "neutral") {
    return {
      backgroundColor: `rgba(249, 168, 37, ${0.15 + ratio * 0.45})`,
      fontWeight: value > 0 ? 600 : 400,
      color: ratio > 0.5 ? "white" : "inherit"
    };
  }

  return {
    backgroundColor: `rgba(198, 40, 40, ${0.15 + ratio * 0.5})`,
    fontWeight: value > 0 ? 600 : 400,
    color: ratio > 0.6 ? "white" : "inherit"
  };
}

export function ThemeSentimentHeatmap({ rows }: ThemeSentimentHeatmapProps) {
  if (!rows || rows.length === 0) {
    return <p className="heatmap-empty">Konu başlığı bazında duygu verisi bulunamadı.</p>
  }

  const totalCount = rows.reduce((sum, r) => sum + r.total, 0);
  const maxPositive = Math.max(...rows.map((r) => r.positive), 1);
  const maxNeutral = Math.max(...rows.map((r) => r.neutral), 1);
  const maxNegative = Math.max(...rows.map((r) => r.negative), 1);

  return (
    <div className="heatmap-wrapper">
      <div className="heatmap-legend" style={{ marginBottom: "1rem", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
        <span>Hücre renkleri: <strong>yeşil=olumlu, sarı=nötr, kırmızı=olumsuz</strong> | Yoğunluk ve ton: kaç kayıt var</span>
      </div>
      <div className="table-responsive">
        <table className="heatmap-table">
          <thead>
            <tr>
              <th>Konu Başlığı</th>
              <th style={{ textAlign: "center" }}>Toplam</th>
              <th style={{ textAlign: "center" }}>Olumlu</th>
              <th style={{ textAlign: "center" }}>Nötr</th>
              <th style={{ textAlign: "center" }}>Olumsuz</th>
              <th style={{ textAlign: "center" }}>Olumsuz Oranı</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.theme}>
                <td className="heatmap-theme">{getThemeDisplayName(row.theme)}</td>
                <td style={{ textAlign: "center", fontWeight: 600 }}>{row.total}</td>
                <td style={{ ...intensityStyle(row.positive, maxPositive, "positive"), textAlign: "center", fontWeight: 500 }}>{row.positive}</td>
                <td style={{ ...intensityStyle(row.neutral, maxNeutral, "neutral"), textAlign: "center", fontWeight: 500 }}>{row.neutral}</td>
                <td style={{ ...intensityStyle(row.negative, maxNegative, "negative"), textAlign: "center", fontWeight: 500 }}>{row.negative}</td>
                <td className={row.negativeRate >= 0.5 ? "heatmap-negative-rate critical" : "heatmap-negative-rate"} style={{ textAlign: "center", fontWeight: 600 }}>
                  %{(row.negativeRate * 100).toFixed(0)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
