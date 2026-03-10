import type { SurveyRow } from "../../data/types/survey.types";
import { getSurveyIds } from "../../data/selectors/surveySelectors";
import { getSurveyDisplayName } from "../../data/constants/surveyMapping";

interface SurveyFilterProps {
  data: SurveyRow[];
  value: string;
  selectedDate: string;
  onChange: (surveyId: string) => void;
  onDateChange: (selectedDate: string) => void;
}

const toDateKey = (evaluatedAt?: string): string | null => {
  if (!evaluatedAt) return null;
  const date = new Date(evaluatedAt);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
};

const formatDateLabel = (dateKey: string): string => {
  const date = new Date(`${dateKey}T00:00:00`);
  return date.toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
};

export function SurveyFilter({ data, value, selectedDate, onChange, onDateChange }: SurveyFilterProps) {
  const surveyIds = getSurveyIds(data);
  const scopedRows = value === "all" ? data : data.filter((row) => row.survey_id === value);
  const availableDates = Array.from(
    new Set(scopedRows.map((row) => toDateKey(row.evaluated_at)).filter(Boolean) as string[])
  ).sort((a, b) => b.localeCompare(a));

  return (
    <div className="filter-group filter-group--stacked">
      <div className="filter-group">
        <label>Anket Seçimi:</label>
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="all">Tüm Anketler ({data.length} yanıt)</option>
          {surveyIds.map((id) => {
            const count = data.filter((r) => r.survey_id === id).length;
            return (
              <option key={id} value={id}>
                {getSurveyDisplayName(id)} ({count} yanıt)
              </option>
            );
          })}
        </select>
      </div>

      <div className="filter-group">
        <label>Tarih Seçimi:</label>
        <select value={selectedDate} onChange={(e) => onDateChange(e.target.value)}>
          <option value="all">Tüm Tarihler ({scopedRows.length} yanıt)</option>
          {availableDates.map((dateKey) => {
            const count = scopedRows.filter((row) => toDateKey(row.evaluated_at) === dateKey).length;
            return (
              <option key={dateKey} value={dateKey}>
                {formatDateLabel(dateKey)} ({count} yanıt)
              </option>
            );
          })}
        </select>
      </div>
    </div>
  );
}
