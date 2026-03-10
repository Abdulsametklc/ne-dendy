import type { SurveyRow } from "../../data/types/survey.types";
import { SENTIMENT_LABELS, getThemeDisplayName, getLocalizedRiskTitle } from "../../data/constants/surveyMapping";

interface ExecutiveSummaryProps {
  rows: SurveyRow[];
}

export function ExecutiveSummary({ rows }: ExecutiveSummaryProps) {
  const topRisks = rows
    .filter((r) => r.should_display && r.action === "follow_up")
    .sort((a, b) => b.severity - a.severity)
    .slice(0, 3);

  const themeCount = new Map<string, number>();
  rows.forEach((r) => {
    r.themes.forEach((t) => {
      themeCount.set(t, (themeCount.get(t) ?? 0) + 1);
    });
  });
  const topThemes = Array.from(themeCount.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const sentiments = { positive: 0, neutral: 0, negative: 0 };
  rows.forEach((r) => sentiments[r.sentiment]++);
  const avgScore =
    rows.length > 0
      ? rows.reduce((a, r) => a + r.score, 0) / rows.length
      : 0;

  return (
    <section className="executive-summary">
      <article className="summary-card card-critical">
        <h3>Kritik Risk Alanları</h3>
        <ul>
          {topRisks.length > 0 ? (
            topRisks.map((r) => (
              <li key={r.label_id}>
                <span style={{ fontSize: '0.95rem', lineHeight: '1.5', flex: 1 }}>
                  {getLocalizedRiskTitle({
                    summary: r.summary,
                    displayLabel: r.display_label,
                    themes: r.themes,
                    sentiment: r.sentiment
                  })}
                </span>
                <strong className="negative" style={{ fontSize: '1.1rem' }}>{r.severity.toFixed(2)}</strong>
              </li>
            ))
          ) : (
            <li className="empty-message">Kritik risk bulunmamaktadır</li>
          )}
        </ul>
      </article>

      <article className="summary-card card-themes">
        <h3>En Sık Görülen Temalar</h3>
        <ul>
          {topThemes.length > 0 ? (
            topThemes.map(([theme, count]) => (
              <li key={theme}>
                <span style={{ fontSize: '0.95rem', fontWeight: 500 }}>{getThemeDisplayName(theme)}</span>
                <strong className="positive" style={{ fontSize: '1.1rem' }}>{count}</strong>
              </li>
            ))
          ) : (
            <li className="empty-message">Tema bulunamadı</li>
          )}
        </ul>
      </article>

      <article className="summary-card card-metrics">
        <h3>Genel Durum</h3>
        <ul>
          <li>
            <span>Ortalama Skor</span>
            <strong>{avgScore.toFixed(2)}</strong>
          </li>
          <li>
            <span>{SENTIMENT_LABELS.positive}</span>
            <strong className="positive">{sentiments.positive}</strong>
          </li>
          <li>
            <span>{SENTIMENT_LABELS.neutral}</span>
            <strong className="neutral">{sentiments.neutral}</strong>
          </li>
          <li>
            <span>{SENTIMENT_LABELS.negative}</span>
            <strong className="negative">{sentiments.negative}</strong>
          </li>
        </ul>
      </article>
    </section>
  );
}
