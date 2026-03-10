import Papa from "papaparse";
import type { Action, SurveyRow } from "../types/survey.types";

type RawRow = Record<string, string>;

const toNum = (v: string | undefined, fallback = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const toBool = (v: string | undefined): boolean => v === "t" || v === "true";

const toArray = (v: string | undefined): string[] => {
  if (!v) return [];
  try {
    const parsed = JSON.parse(v);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
};

const normalizeSentiment = (v: string | undefined): { sentiment: SurveyRow["sentiment"]; valid: boolean } => {
  const raw = (v ?? "").trim().toLowerCase();
  if (raw === "positive" || raw === "neutral" || raw === "negative") {
    return { sentiment: raw, valid: true };
  }
  // Keep row in dataset, but mark sentiment invalid so sentiment KPIs can skip it.
  return { sentiment: "neutral", valid: false };
};

const normalizeAction = (v: string | undefined): Action => {
  const raw = (v ?? "").trim().toLowerCase();
  if (raw === "follow_up" || raw === "watch" || raw === "ignore") {
    return raw as Action;
  }
  return "ignore";
};

const normalize = (r: RawRow): SurveyRow => {
  const sentiment = normalizeSentiment(r.sentiment);
  return {
  label_id: toNum(r.label_id),
  tenant_id: toNum(r.tenant_id),
  survey_participation_id: toNum(r.survey_participation_id),
  participant_id: toNum(r.participant_id),
  survey_id: String(r.survey_id ?? ""),
  question_id: toNum(r.question_id),
  evaluated_at: String(r.evaluated_at ?? ""),
  score: toNum(r.score),
  sentiment: sentiment.sentiment,
  sentiment_valid: sentiment.valid,
  should_display: toBool(r.should_display),
  display_label: String(r.display_label ?? ""),
  display_note: String(r.display_note ?? ""),
  severity: toNum(r.severity),
  confidence: toNum(r.confidence),
  themes: toArray(r.themes),
  risk_flags: toArray(r.risk_flags),
  action: normalizeAction(r.action),
  summary: String(r.summary ?? "")
  };
};

export function parseSurveyCsv(csvText: string): SurveyRow[] {
  const parsed = Papa.parse<RawRow>(csvText, {
    header: true,
    skipEmptyLines: true
  });

  return parsed.data
    .filter((r: RawRow) => Boolean(r && r.survey_id))
    .map(normalize);
}