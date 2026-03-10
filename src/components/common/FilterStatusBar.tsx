import { SENTIMENT_LABELS, ACTION_LABELS } from "../../data/constants/surveyMapping";
import type { Sentiment, Action } from "../../data/types/survey.types";
import { getSurveyDisplayName } from "../../data/constants/surveyMapping";

const formatDateLabel = (dateKey: string): string => {
  const date = new Date(`${dateKey}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateKey;
  return date.toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
};

interface FilterStatusBarProps {
  surveyId: string;
  selectedDate: string;
  sentiments: Sentiment[];
  actions: Action[];
  searchTerm: string;
  filteredCount: number;
  totalCount: number;
  onReset: () => void;
}

export function FilterStatusBar({
  surveyId,
  selectedDate,
  sentiments,
  actions,
  searchTerm,
  filteredCount,
  totalCount,
  onReset,
}: FilterStatusBarProps) {
  const isAnyFilterActive =
    selectedDate !== "all" || sentiments.length > 0 || actions.length > 0 || searchTerm.trim().length > 0;

  if (!isAnyFilterActive && surveyId === "all") {
    return null;
  }

  return (
    <div
      style={{
        background: "var(--bg)",
        border: "1px solid var(--border)",
        borderRadius: "6px",
        padding: "0.75rem 1rem",
        marginBottom: "1rem",
        fontSize: "0.85rem",
        display: "flex",
        gap: "1rem",
        alignItems: "center",
        flexWrap: "wrap",
      }}
    >
      <div style={{ flex: 1, color: "var(--text)" }}>
        <span style={{ fontWeight: 600 }}>Aktif Filtreler:</span>
        {surveyId !== "all" && (
          <span style={{ marginLeft: "0.5rem" }}>
            Anket: <strong>{getSurveyDisplayName(surveyId)}</strong>
          </span>
        )}
        {selectedDate !== "all" && (
          <span style={{ marginLeft: "0.75rem" }}>
            Tarih: <strong>{formatDateLabel(selectedDate)}</strong>
          </span>
        )}
        {sentiments.length > 0 && (
          <span style={{ marginLeft: "0.75rem" }}>
            Duygular: <strong>{sentiments.map((s) => SENTIMENT_LABELS[s]).join(", ")}</strong>
          </span>
        )}
        {actions.length > 0 && (
          <span style={{ marginLeft: "0.75rem" }}>
            Aksiyonlar: <strong>{actions.map((a) => ACTION_LABELS[a]).join(", ")}</strong>
          </span>
        )}
        {searchTerm.trim() && (
          <span style={{ marginLeft: "0.75rem" }}>
            Arama: <strong>{searchTerm}</strong>
          </span>
        )}
        <span style={{ marginLeft: "0.75rem", color: "var(--text-secondary)" }}>
          ({filteredCount} / {totalCount} kayıt)
        </span>
      </div>
    </div>
  );
}
