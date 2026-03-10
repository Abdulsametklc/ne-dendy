import type { SurveyRow } from "../../data/types/survey.types";
import { SENTIMENT_LABELS, ACTION_LABELS, getLocalizedRiskTitle } from "../../data/constants/surveyMapping";

interface RiskInsightsTableProps {
  rows: SurveyRow[];
  maxRows?: number;
}

export function RiskInsightsTable({
  rows,
  maxRows = 12
}: RiskInsightsTableProps) {
  const sorted = rows
    .filter((r) => r.should_display)
    .sort((a, b) => b.severity - a.severity)
    .slice(0, maxRows);

  if (sorted.length === 0) {
    return (
      <div className="empty-state">
        <p>Görüntülenebilir risk alanı bulunamadı</p>
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="risk-table">
        <thead>
          <tr>
            <th>Başlık</th>
            <th>Duygu Durumu</th>
            <th>Aksiyon</th>
            <th>Ciddiyet Skoru</th>
            <th>Güven Skoru</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr
              key={r.label_id}
              className={`risk-row risk-row--${r.action}`}
            >
              <td className="risk-label">
                {getLocalizedRiskTitle({
                  summary: r.summary,
                  displayLabel: r.display_label,
                  themes: r.themes,
                  sentiment: r.sentiment
                })}
              </td>
              <td>
                <span className={`badge badge-${r.sentiment}`}>
                  {SENTIMENT_LABELS[r.sentiment] || "—"}
                </span>
              </td>
              <td>
                <span className={`badge badge-action badge-${r.action}`}>
                  {ACTION_LABELS[r.action] || "—"}
                </span>
              </td>
              <td className="severity-value">
                {r.severity != null ? r.severity.toFixed(2) : "—"}
              </td>
              <td className="confidence-value">
                {r.confidence != null ? r.confidence.toFixed(2) : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
