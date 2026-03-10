import type { ParticipantRiskRow } from "../../data/selectors/surveySelectors";

interface ParticipantRiskTableProps {
  rows: ParticipantRiskRow[];
}

export function ParticipantRiskTable({ rows }: ParticipantRiskTableProps) {
  if (!rows || rows.length === 0) {
    return <p className="participant-risk-empty">Katılımcı bazlı risk verisi bulunamadı.</p>
  }

  return (
    <div className="table-responsive">
      <table className="participant-risk-table">
        <thead>
          <tr>
            <th>Katılımcı ID</th>
            <th>Toplam Yanıt</th>
            <th>Olumsuz (Adet/Oran)</th>
            <th>Acil Takip</th>
            <th>Gözlemde</th>
            <th>Ort. Ciddiyet</th>
            <th>Ort. Güven</th>
            <th>Risk Skoru</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.participantId}>
              <td className="participant-id-cell">#{row.participantId}</td>
              <td>{row.totalResponses}</td>
              <td>
                {row.negativeCount} / %{(row.negativeRate * 100).toFixed(1)}
              </td>
              <td>{row.followUpCount}</td>
              <td>{row.watchCount}</td>
              <td>{row.avgSeverity.toFixed(2)}</td>
              <td>{row.avgConfidence.toFixed(2)}</td>
              <td className={row.riskScore >= 0.45 ? "risk-score-cell high" : "risk-score-cell"}>
                {row.riskScore.toFixed(3)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
