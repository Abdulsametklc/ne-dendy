import type { ActionTracker } from "../../data/selectors/surveySelectors";

export function ActionTrackerPanel({ data }: { data: ActionTracker }) {
  const getStatusColor = (daysAgo: number): string => {
    if (daysAgo > 7) return "#cc0000";
    if (daysAgo > 3) return "#ff9900";
    return "#ff9900";
  };

  const getStatusLabel = (daysAgo: number): string => {
    if (daysAgo > 7) return "[ESKİ] Zamanında gözden kaçmış";
    if (daysAgo > 3) return "[BEKLEMEDE] Önümüzde";
    return "[YENİ] Yeni kayıt";
  };

  if (data.totalFollowUps === 0) {
    return (
      <>
        <h3 className="action-tracker-subtitle">
          Gecikmeli Kayıtlar:
        </h3>
        <p className="action-tracker-muted">
          Açık acil takip kaydı yok. Mükemmel!
        </p>
      </>
    );
  }

  return (
    <>
      <h3 className="action-tracker-subtitle" style={{ marginTop: 0 }}>
        Hemen Müdahale Edilmesi Gerek:
      </h3>

      <div className="action-tracker-metrics">
        <div className="action-tracker-metric action-tracker-metric--danger">
          <div className="action-tracker-metric-value action-tracker-metric-value--danger">
            {data.totalFollowUps}
          </div>
          <div className="action-tracker-metric-label">
            Toplam Açık
          </div>
        </div>

        <div className={`action-tracker-metric ${data.oldestDays > 7 ? "action-tracker-metric--danger" : "action-tracker-metric--warn"}`}>
          <div className={`action-tracker-metric-value ${data.oldestDays > 7 ? "action-tracker-metric-value--danger" : "action-tracker-metric-value--warn"}`}>
            {data.oldestDays}
          </div>
          <div className="action-tracker-metric-label">
            En Eski (gün)
          </div>
        </div>

        <div className="action-tracker-metric action-tracker-metric--warn">
          <div className="action-tracker-metric-value action-tracker-metric-value--warn">
            {data.averageDays}
          </div>
          <div className="action-tracker-metric-label">
            Ortalama (gün)
          </div>
        </div>
      </div>

      <div className="action-tracker-list">
        {data.records.map((record) => (
          <div
            key={record.id}
            className="action-tracker-row"
            style={{ borderLeftColor: getStatusColor(record.daysAgo) }}
          >
            <div className="action-tracker-row-main">
              <div className="action-tracker-row-title">
                {record.label}
              </div>
              <div className="action-tracker-row-meta">
                <span>{getStatusLabel(record.daysAgo)}</span>
                <span style={{ margin: "0 0.5rem" }}>|</span>
                <span>
                  Ciddiyet: <strong style={{ color: record.severity > 0.5 ? "#cc0000" : "#ff9900" }}>
                    {record.severity.toFixed(2)}
                  </strong>
                </span>
              </div>
            </div>
            <div className="action-tracker-row-age" style={{ color: getStatusColor(record.daysAgo) }}>
              {record.daysAgo} gün
            </div>
          </div>
        ))}
      </div>

      <div className="action-tracker-note">
        <p className="action-tracker-note-text">
          {data.oldestDays > 7 
            ? `[ACİL] ${data.totalFollowUps} kayıt açık, en eski ${data.oldestDays} gündür. Derhal müdahale edilmesi gerek.` 
            : `[İYİ] Açık kayıtlar zamanında çözülüyor (ort. ${data.averageDays} gün).`}
        </p>
      </div>
    </>
  );
}
