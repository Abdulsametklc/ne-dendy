import type { DashboardMetrics, SurveyRow } from "../types/survey.types";

const hasValidSentiment = (row: SurveyRow): boolean => row.sentiment_valid !== false;

export function getSurveyIds(rows: SurveyRow[]): string[] {
  return Array.from(new Set(rows.map((r) => r.survey_id))).sort();
}

export function filterBySurveyId(rows: SurveyRow[], surveyId: string): SurveyRow[] {
  return surveyId === "all" ? rows : rows.filter((r) => r.survey_id === surveyId);
}

export function buildMetrics(rows: SurveyRow[]): DashboardMetrics {
  const sentimentCounts = { positive: 0, neutral: 0, negative: 0 };
  const actionCounts = { follow_up: 0, watch: 0, ignore: 0 };

  let validSentimentCount = 0;
  let invalidSentimentCount = 0;

  rows.forEach((r) => {
    if (!hasValidSentiment(r)) {
      invalidSentimentCount += 1;
    } else {
      sentimentCounts[r.sentiment]++;
      validSentimentCount += 1;
    }
    actionCounts[r.action]++;
  });

  return {
    totalResponses: validSentimentCount,
    totalRows: rows.length,
    invalidSentimentCount,
    avgScore: rows.length > 0 ? rows.reduce((a, r) => a + r.score, 0) / rows.length : 0,
    sentimentCounts,
    actionCounts,
    riskCount: actionCounts.follow_up
  };
}

export function sentimentChartData(metrics: DashboardMetrics) {
  return [
    { name: "Olumlu", value: metrics.sentimentCounts.positive },
    { name: "Nötr", value: metrics.sentimentCounts.neutral },
    { name: "Olumsuz", value: metrics.sentimentCounts.negative }
  ];
}

export function actionChartData(metrics: DashboardMetrics) {
  return [
    { name: "Follow Up", value: metrics.actionCounts.follow_up },
    { name: "Watch", value: metrics.actionCounts.watch },
    { name: "Ignore", value: metrics.actionCounts.ignore }
  ];
}

export function topRiskRows(rows: SurveyRow[], limit = 12): SurveyRow[] {
  return rows
    .filter((r) => r.should_display)
    .sort((a, b) => b.severity - a.severity)
    .slice(0, limit);
}

// ===== ADVANCED SELECTORS (Section 3) =====

export interface ThemeFrequencyItem {
  theme: string;
  count: number;
  percentage: number;
  avgSeverity: number;
}

export function themeFrequency(rows: SurveyRow[]): ThemeFrequencyItem[] {
  const map = new Map<string, { count: number; totalSeverity: number }>();
  
  rows.forEach((row) => {
    row.themes.forEach((theme) => {
      const current = map.get(theme) ?? { count: 0, totalSeverity: 0 };
      map.set(theme, {
        count: current.count + 1,
        totalSeverity: current.totalSeverity + row.severity
      });
    });
  });

  const total = rows.length || 1;
  return Array.from(map.entries())
    .map(([theme, data]) => ({
      theme,
      count: data.count,
      percentage: (data.count / total) * 100,
      avgSeverity: data.totalSeverity / data.count
    }))
    .sort((a, b) => b.count - a.count);
}

export interface TrendPoint {
  period: string;
  sentiment: Record<string, number>;
  riskCount: number;
}

export function trendAnalysis(rows: SurveyRow[], periodSize = 10): TrendPoint[] {
  const periods: Map<string, { sentiments: Record<string, number>; risks: number }> = new Map();

  rows.forEach((row) => {
    if (!hasValidSentiment(row)) return;

    const rawDate = row.evaluated_at ? new Date(row.evaluated_at) : null;
    const periodKey = rawDate && !Number.isNaN(rawDate.getTime())
      ? rawDate.toISOString().slice(0, 10)
      : "unknown";

    const current = periods.get(periodKey) ?? {
      sentiments: { positive: 0, neutral: 0, negative: 0 },
      risks: 0
    };

    current.sentiments[row.sentiment]++;
    if (row.action === "follow_up") current.risks++;

    periods.set(periodKey, current);
  });

  const toDisplayDate = (isoDate: string): string => {
    if (isoDate === "unknown") return "Tarih Bilinmiyor";
    const date = new Date(`${isoDate}T00:00:00`);
    return date.toLocaleDateString("tr-TR", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  return Array.from(periods.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([periodKey, data]) => ({
      period: toDisplayDate(periodKey),
      sentiment: data.sentiments,
      riskCount: data.risks
    }));
}

export function sentimentTrendData(trends: TrendPoint[]) {
  return trends.map((t) => ({
    period: t.period,
    positive: t.sentiment.positive ?? 0,
    neutral: t.sentiment.neutral ?? 0,
    negative: t.sentiment.negative ?? 0
  }));
}

export function riskSeverityTrend(trends: TrendPoint[]) {
  return trends.map((t) => ({
    period: t.period,
    risks: t.riskCount
  }));
}

// ===== PROFESSIONAL ANALYTICS =====

/** Aksiyon Takip: Follow-up aksiyonların durumu */
export interface ActionTracker {
  totalFollowUps: number;
  oldestDays: number;
  averageDays: number;
  records: Array<{
    id: number;
    label: string;
    severity: number;
    daysAgo: number;
  }>;
}

export function actionTrackerAnalysis(rows: SurveyRow[]): ActionTracker {
  const now = new Date();
  const followUps = rows
    .filter((r) => r.action === "follow_up" && r.should_display && r.evaluated_at)
    .map((r) => {
      const date = new Date(r.evaluated_at!);
      const daysAgo = Math.floor(
        (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
      );
      return { date, daysAgo, row: r };
    })
    .sort((a, b) => b.daysAgo - a.daysAgo)
    .slice(0, 10);

  const daysArray = followUps.map((f) => f.daysAgo);
  const oldest = daysArray.length > 0 ? Math.max(...daysArray) : 0;
  const average = daysArray.length > 0 ? Math.round(daysArray.reduce((a, b) => a + b, 0) / daysArray.length) : 0;

  return {
    totalFollowUps: rows.filter((r) => r.action === "follow_up").length,
    oldestDays: oldest,
    averageDays: average,
    records: followUps.map((f) => ({
      id: f.row.label_id,
      label: f.row.display_label || f.row.summary.slice(0, 40),
      severity: f.row.severity,
      daysAgo: f.daysAgo
    }))
  };
}

// ===== NEW STRATEGIC ANALYTICS =====

export interface ThemeSentimentHeatRow {
  theme: string;
  total: number;
  positive: number;
  neutral: number;
  negative: number;
  negativeRate: number;
}

export function themeSentimentHeatmap(rows: SurveyRow[], limit = 12): ThemeSentimentHeatRow[] {
  const map = new Map<string, { total: number; positive: number; neutral: number; negative: number }>();

  rows.forEach((row) => {
    if (!hasValidSentiment(row)) return;

    row.themes.forEach((theme) => {
      const current = map.get(theme) ?? { total: 0, positive: 0, neutral: 0, negative: 0 };
      current.total += 1;
      current[row.sentiment] += 1;
      map.set(theme, current);
    });
  });

  return Array.from(map.entries())
    .map(([theme, value]) => ({
      theme,
      total: value.total,
      positive: value.positive,
      neutral: value.neutral,
      negative: value.negative,
      negativeRate: value.total > 0 ? value.negative / value.total : 0
    }))
    .sort((a, b) => {
      const byNegativeRate = b.negativeRate - a.negativeRate;
      if (Math.abs(byNegativeRate) > 0.01) return byNegativeRate;
      return b.total - a.total;
    })
    .slice(0, limit);
}

export interface ParticipantRiskRow {
  participantId: number;
  totalResponses: number;
  negativeCount: number;
  negativeRate: number;
  followUpCount: number;
  watchCount: number;
  avgSeverity: number;
  avgConfidence: number;
  riskScore: number;
}

export function participantRiskScores(rows: SurveyRow[], limit = 15): ParticipantRiskRow[] {
  const actionWeight: Record<string, number> = {
    follow_up: 1.4,
    watch: 1,
    ignore: 0.4
  };

  const grouped = new Map<number, {
    totalResponses: number;
    negativeCount: number;
    followUpCount: number;
    watchCount: number;
    severitySum: number;
    confidenceSum: number;
    weightedRisk: number;
  }>();

  rows.forEach((row) => {
    const participantId = row.participant_id;
    const current = grouped.get(participantId) ?? {
      totalResponses: 0,
      negativeCount: 0,
      followUpCount: 0,
      watchCount: 0,
      severitySum: 0,
      confidenceSum: 0,
      weightedRisk: 0
    };

    current.totalResponses += 1;
    if (row.sentiment === "negative") current.negativeCount += 1;
    if (row.action === "follow_up") current.followUpCount += 1;
    if (row.action === "watch") current.watchCount += 1;

    current.severitySum += row.severity;
    current.confidenceSum += row.confidence;
    current.weightedRisk += row.severity * row.confidence * (actionWeight[row.action] ?? 1);

    grouped.set(participantId, current);
  });

  return Array.from(grouped.entries())
    .map(([participantId, value]) => {
      const avgSeverity = value.totalResponses > 0 ? value.severitySum / value.totalResponses : 0;
      const avgConfidence = value.totalResponses > 0 ? value.confidenceSum / value.totalResponses : 0;
      const normalizedRiskScore = value.totalResponses > 0
        ? value.weightedRisk / value.totalResponses
        : 0;

      return {
        participantId,
        totalResponses: value.totalResponses,
        negativeCount: value.negativeCount,
        negativeRate: value.totalResponses > 0 ? value.negativeCount / value.totalResponses : 0,
        followUpCount: value.followUpCount,
        watchCount: value.watchCount,
        avgSeverity,
        avgConfidence,
        riskScore: normalizedRiskScore
      };
    })
    .sort((a, b) => {
      const byRisk = b.riskScore - a.riskScore;
      if (Math.abs(byRisk) > 0.001) return byRisk;
      return b.followUpCount - a.followUpCount;
    })
    .slice(0, limit);
}

export type QuadrantKey = "high_high" | "high_low" | "low_high" | "low_low";

export interface QuadrantPoint {
  id: number;
  label: string;
  participantId: number;
  severity: number;
  confidence: number;
  action: SurveyRow["action"];
  sentiment: SurveyRow["sentiment"];
  quadrant: QuadrantKey;
}

export interface QuadrantSummary {
  key: QuadrantKey;
  label: string;
  count: number;
}

export interface SeverityConfidenceQuadrantResult {
  points: QuadrantPoint[];
  summary: QuadrantSummary[];
  thresholds: {
    severity: number;
    confidence: number;
  };
  hiddenHighRiskCount: number;
}

function resolveQuadrant(severity: number, confidence: number, severityThreshold: number, confidenceThreshold: number): QuadrantKey {
  if (severity >= severityThreshold && confidence >= confidenceThreshold) return "high_high";
  if (severity >= severityThreshold && confidence < confidenceThreshold) return "high_low";
  if (severity < severityThreshold && confidence >= confidenceThreshold) return "low_high";
  return "low_low";
}

export function severityConfidenceQuadrant(
  rows: SurveyRow[],
  opts?: { severityThreshold?: number; confidenceThreshold?: number; maxPoints?: number }
): SeverityConfidenceQuadrantResult {
  const severityThreshold = opts?.severityThreshold ?? 0.6;
  const confidenceThreshold = opts?.confidenceThreshold ?? 0.7;
  const maxPoints = opts?.maxPoints ?? 120;

  const eligible = rows.filter((row) =>
    row.should_display &&
    Number.isFinite(row.severity) &&
    Number.isFinite(row.confidence)
  );

  const summaryCounter: Record<QuadrantKey, number> = {
    high_high: 0,
    high_low: 0,
    low_high: 0,
    low_low: 0
  };

  eligible.forEach((row) => {
    const key = resolveQuadrant(row.severity, row.confidence, severityThreshold, confidenceThreshold);
    summaryCounter[key] += 1;
  });

  const points = eligible
    .slice()
    .sort((a, b) => (b.severity * b.confidence) - (a.severity * a.confidence))
    .slice(0, maxPoints)
    .map((row) => ({
      id: row.label_id,
      label: row.display_label || row.summary,
      participantId: row.participant_id,
      severity: row.severity,
      confidence: row.confidence,
      action: row.action,
      sentiment: row.sentiment,
      quadrant: resolveQuadrant(row.severity, row.confidence, severityThreshold, confidenceThreshold)
    }));

  return {
    points,
    summary: [
      { key: "high_high", label: "Yüksek Ciddiyet + Yüksek Güven (Hemen Takip)", count: summaryCounter.high_high },
      { key: "high_low", label: "Yüksek Ciddiyet + Düşük Güven (Doğrula)", count: summaryCounter.high_low },
      { key: "low_high", label: "Düşük Ciddiyet + Yüksek Güven (İzle)", count: summaryCounter.low_high },
      { key: "low_low", label: "Düşük Ciddiyet + Düşük Güven (Backlog)", count: summaryCounter.low_low }
    ],
    thresholds: {
      severity: severityThreshold,
      confidence: confidenceThreshold
    },
    hiddenHighRiskCount: eligible.filter((row) =>
      row.action === "watch" &&
      row.severity >= severityThreshold &&
      row.confidence >= confidenceThreshold
    ).length
  };
}
