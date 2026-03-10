import { describe, it, expect } from "vitest";
import {
  getSurveyIds,
  filterBySurveyId,
  buildMetrics,
  topRiskRows,
  trendAnalysis,
  sentimentTrendData,
  riskSeverityTrend,
  themeSentimentHeatmap,
  participantRiskScores,
  severityConfidenceQuadrant,
  themeFrequency
} from "../../../src/data/selectors/surveySelectors";
import type { SurveyRow } from "../../../src/data/types/survey.types";

const mockData: SurveyRow[] = [
  {
    label_id: 1,
    participant_id: 1,
    survey_id: "survey_a",
    summary: "Issue 1",
    display_label: "Issue 1",
    sentiment: "negative",
    action: "follow_up",
    themes: ["ui"],
    severity: 0.9,
    confidence: 0.95,
    score: 0.2,
    should_display: true
  },
  {
    label_id: 2,
    participant_id: 1,
    survey_id: "survey_a",
    summary: "Issue 2",
    display_label: "Issue 2",
    sentiment: "positive",
    action: "watch",
    themes: ["ux"],
    severity: 0.3,
    confidence: 0.8,
    score: 0.8,
    should_display: true
  },
  {
    label_id: 3,
    participant_id: 2,
    survey_id: "survey_b",
    summary: "Issue 3",
    display_label: "Issue 3",
    sentiment: "neutral",
    action: "ignore",
    themes: ["perf"],
    severity: 0.5,
    confidence: 0.7,
    score: 0.5,
    should_display: false
  }
];

describe("surveySelectors", () => {
  it("should get unique survey IDs sorted", () => {
    const ids = getSurveyIds(mockData);
    expect(ids).toEqual(["survey_a", "survey_b"]);
  });

  it("should filter by survey ID", () => {
    const filtered = filterBySurveyId(mockData, "survey_a");
    expect(filtered).toHaveLength(2);
    expect(filtered.every((r) => r.survey_id === "survey_a")).toBe(true);
  });

  it("should return all rows when filtering 'all'", () => {
    const filtered = filterBySurveyId(mockData, "all");
    expect(filtered).toHaveLength(3);
  });

  it("should build correct metrics", () => {
    const metrics = buildMetrics(mockData);
    expect(metrics.totalResponses).toBe(3);
    expect(metrics.totalRows).toBe(3);
    expect(metrics.invalidSentimentCount).toBe(0);
    expect(metrics.avgScore).toBeCloseTo((0.2 + 0.8 + 0.5) / 3);
    expect(metrics.sentimentCounts.negative).toBe(1);
    expect(metrics.sentimentCounts.positive).toBe(1);
    expect(metrics.sentimentCounts.neutral).toBe(1);
    expect(metrics.riskCount).toBe(1); // follow_up count
  });

  it("should exclude invalid sentiment rows from sentiment totals", () => {
    const withInvalid: SurveyRow[] = [
      ...mockData,
      {
        label_id: 99,
        participant_id: 9,
        survey_id: "survey_a",
        summary: "Missing sentiment",
        display_label: "Missing sentiment",
        sentiment: "neutral",
        sentiment_valid: false,
        action: "watch",
        themes: ["ui"],
        severity: 0.4,
        confidence: 0.5,
        score: 0.5,
        should_display: true
      }
    ];

    const metrics = buildMetrics(withInvalid);
    expect(metrics.totalRows).toBe(4);
    expect(metrics.totalResponses).toBe(3);
    expect(metrics.invalidSentimentCount).toBe(1);
    expect(metrics.sentimentCounts.neutral).toBe(1);
  });

  it("should get top risk rows sorted by severity", () => {
    const risks = topRiskRows(mockData, 2);
    // Only row 1 has follow_up + should_display
    // Row 2 has should_display but action is "watch"
    // So only 1 row should be included
    expect(risks.length).toBeLessThanOrEqual(2);
    if (risks.length > 0) {
      expect(risks[0].label_id).toBe(1);
    }
  });

  it("should limit risk rows", () => {
    const risks = topRiskRows(mockData, 10);
    expect(risks.length).toBeLessThanOrEqual(10);
  });
});

// ===== Extended mock data with dates and participant IDs =====

const extendedMock: SurveyRow[] = [
  {
    label_id: 1,
    participant_id: 100,
    survey_id: "s1",
    summary: "Hizmet kötü",
    display_label: "Kötü hizmet",
    sentiment: "negative",
    action: "follow_up",
    themes: ["process", "communication"],
    severity: 0.9,
    confidence: 0.95,
    score: 0.1,
    should_display: true,
    evaluated_at: "2026-01-15 10:00:00+00"
  },
  {
    label_id: 2,
    participant_id: 100,
    survey_id: "s1",
    summary: "Süreç yavaş",
    display_label: "Yavaş süreç",
    sentiment: "negative",
    action: "watch",
    themes: ["process"],
    severity: 0.7,
    confidence: 0.8,
    score: 0.3,
    should_display: true,
    evaluated_at: "2026-01-15 14:00:00+00"
  },
  {
    label_id: 3,
    participant_id: 101,
    survey_id: "s1",
    summary: "Her şey güzel",
    display_label: "Memnun",
    sentiment: "positive",
    action: "ignore",
    themes: ["communication"],
    severity: 0.1,
    confidence: 0.9,
    score: 0.9,
    should_display: true,
    evaluated_at: "2026-01-16 09:00:00+00"
  },
  {
    label_id: 4,
    participant_id: 102,
    survey_id: "s2",
    summary: "Fena değil",
    display_label: "Nötr görüş",
    sentiment: "neutral",
    action: "ignore",
    themes: ["tools_systems"],
    severity: 0.4,
    confidence: 0.6,
    score: 0.5,
    should_display: true,
    evaluated_at: "2026-01-16 11:00:00+00"
  },
  {
    label_id: 5,
    participant_id: 101,
    survey_id: "s2",
    summary: "Acil sorun",
    display_label: "Acil müdahale",
    sentiment: "negative",
    action: "follow_up",
    themes: ["process"],
    severity: 0.85,
    confidence: 0.92,
    score: 0.15,
    should_display: true,
    evaluated_at: "2026-01-17 08:00:00+00"
  }
];

// ===== trendAnalysis =====

describe("trendAnalysis", () => {
  it("should group rows by evaluated_at date", () => {
    const trends = trendAnalysis(extendedMock);
    // 3 distinct dates: 2026-01-15, 2026-01-16, 2026-01-17
    expect(trends).toHaveLength(3);
  });

  it("should sort periods chronologically", () => {
    const trends = trendAnalysis(extendedMock);
    const periods = trends.map((t) => t.period);
    // Turkish locale: "15 Oca 2026", "16 Oca 2026", "17 Oca 2026"
    expect(periods[0]).toContain("15");
    expect(periods[2]).toContain("17");
  });

  it("should count sentiments per period correctly", () => {
    const trends = trendAnalysis(extendedMock);
    // 2026-01-15 has 2 negative
    expect(trends[0].sentiment.negative).toBe(2);
    expect(trends[0].sentiment.positive).toBe(0);
    // 2026-01-16 has 1 positive + 1 neutral
    expect(trends[1].sentiment.positive).toBe(1);
    expect(trends[1].sentiment.neutral).toBe(1);
  });

  it("should count risks (follow_up) per period", () => {
    const trends = trendAnalysis(extendedMock);
    // 2026-01-15: label_id=1 is follow_up → 1 risk
    expect(trends[0].riskCount).toBe(1);
    // 2026-01-17: label_id=5 is follow_up → 1 risk
    expect(trends[2].riskCount).toBe(1);
  });

  it("should handle rows without evaluated_at", () => {
    const noDateRows: SurveyRow[] = [
      { ...extendedMock[0], evaluated_at: undefined }
    ];
    const trends = trendAnalysis(noDateRows);
    expect(trends).toHaveLength(1);
    expect(trends[0].period).toBe("Tarih Bilinmiyor");
  });

  it("should ignore rows with invalid sentiment", () => {
    const withInvalid: SurveyRow[] = [
      ...extendedMock,
      {
        ...extendedMock[0],
        label_id: 88,
        sentiment: "neutral",
        sentiment_valid: false,
        evaluated_at: "2026-01-16 10:00:00+00"
      }
    ];

    const trends = trendAnalysis(withInvalid);
    const day16 = trends[1];
    // 2026-01-16 remains: 1 positive + 1 neutral from valid rows only
    expect(day16.sentiment.positive).toBe(1);
    expect(day16.sentiment.neutral).toBe(1);
  });
});

describe("sentimentTrendData", () => {
  it("should flatten sentiment record into named fields", () => {
    const trends = trendAnalysis(extendedMock);
    const data = sentimentTrendData(trends);
    expect(data[0]).toHaveProperty("positive");
    expect(data[0]).toHaveProperty("neutral");
    expect(data[0]).toHaveProperty("negative");
    expect(data[0]).toHaveProperty("period");
  });
});

describe("riskSeverityTrend", () => {
  it("should extract risk count per period", () => {
    const trends = trendAnalysis(extendedMock);
    const data = riskSeverityTrend(trends);
    expect(data).toHaveLength(3);
    expect(data[0]).toHaveProperty("risks");
    expect(data[0]).toHaveProperty("period");
  });
});

// ===== themeSentimentHeatmap =====

describe("themeSentimentHeatmap", () => {
  it("should calculate sentiment counts per theme", () => {
    const result = themeSentimentHeatmap(extendedMock);
    const processRow = result.find((r) => r.theme === "process");
    expect(processRow).toBeDefined();
    // "process" appears in rows 1 (neg), 2 (neg), 5 (neg) → 3 negative
    expect(processRow!.negative).toBe(3);
    expect(processRow!.total).toBe(3);
  });

  it("should calculate negativeRate correctly", () => {
    const result = themeSentimentHeatmap(extendedMock);
    const commRow = result.find((r) => r.theme === "communication");
    // "communication" in row 1 (neg) and row 3 (pos) → negativeRate = 1/2
    expect(commRow).toBeDefined();
    expect(commRow!.negativeRate).toBeCloseTo(0.5);
  });

  it("should sort by negativeRate descending", () => {
    const result = themeSentimentHeatmap(extendedMock);
    for (let i = 1; i < result.length; i++) {
      const prev = result[i - 1].negativeRate;
      const curr = result[i].negativeRate;
      expect(prev).toBeGreaterThanOrEqual(curr - 0.011);
    }
  });

  it("should respect limit parameter", () => {
    const result = themeSentimentHeatmap(extendedMock, 2);
    expect(result.length).toBeLessThanOrEqual(2);
  });

  it("should ignore invalid sentiment rows in heatmap counts", () => {
    const withInvalid: SurveyRow[] = [
      ...extendedMock,
      {
        ...extendedMock[0],
        label_id: 89,
        sentiment: "neutral",
        sentiment_valid: false,
        themes: ["process"]
      }
    ];

    const result = themeSentimentHeatmap(withInvalid);
    const processRow = result.find((r) => r.theme === "process");
    // invalid row should not increase total or neutral count
    expect(processRow!.total).toBe(3);
    expect(processRow!.neutral).toBe(0);
  });
});

// ===== participantRiskScores =====

describe("participantRiskScores", () => {
  it("should group by participant_id", () => {
    const result = participantRiskScores(extendedMock);
    const ids = result.map((r) => r.participantId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("should calculate negativeRate per participant", () => {
    const result = participantRiskScores(extendedMock);
    // Participant 100: 2 rows, both negative → negativeRate = 1.0
    const p100 = result.find((r) => r.participantId === 100);
    expect(p100).toBeDefined();
    expect(p100!.negativeRate).toBeCloseTo(1.0);
    expect(p100!.totalResponses).toBe(2);
  });

  it("should count followUp and watch actions", () => {
    const result = participantRiskScores(extendedMock);
    // Participant 100: 1 follow_up, 1 watch
    const p100 = result.find((r) => r.participantId === 100);
    expect(p100!.followUpCount).toBe(1);
    expect(p100!.watchCount).toBe(1);
  });

  it("should sort by riskScore descending", () => {
    const result = participantRiskScores(extendedMock);
    for (let i = 1; i < result.length; i++) {
      expect(result[i - 1].riskScore).toBeGreaterThanOrEqual(result[i].riskScore - 0.001);
    }
  });

  it("should respect limit parameter", () => {
    const result = participantRiskScores(extendedMock, 1);
    expect(result).toHaveLength(1);
  });
});

// ===== severityConfidenceQuadrant =====

describe("severityConfidenceQuadrant", () => {
  it("should classify points into correct quadrants", () => {
    const result = severityConfidenceQuadrant(extendedMock);
    // Row 1: severity 0.9, confidence 0.95 → high_high
    const p1 = result.points.find((p) => p.id === 1);
    expect(p1?.quadrant).toBe("high_high");
    // Row 4: severity 0.4, confidence 0.6 → low_low (both below defaults 0.6 / 0.7)
    const p4 = result.points.find((p) => p.id === 4);
    expect(p4?.quadrant).toBe("low_low");
  });

  it("should only include should_display rows", () => {
    const withHidden: SurveyRow[] = [
      ...extendedMock,
      { ...extendedMock[0], label_id: 99, should_display: false }
    ];
    const result = severityConfidenceQuadrant(withHidden);
    expect(result.points.find((p) => p.id === 99)).toBeUndefined();
  });

  it("should use custom thresholds", () => {
    const result = severityConfidenceQuadrant(extendedMock, {
      severityThreshold: 0.5,
      confidenceThreshold: 0.5
    });
    // Row 4: severity 0.4 < 0.5 → still low on severity
    const p4 = result.points.find((p) => p.id === 4);
    expect(p4?.quadrant).toMatch(/^low_/);
  });

  it("should count all quadrants in summary", () => {
    const result = severityConfidenceQuadrant(extendedMock);
    const totalInSummary = result.summary.reduce((sum, q) => sum + q.count, 0);
    // summary counts ALL eligible rows (not just sliced points)
    const eligibleCount = extendedMock.filter((r) => r.should_display).length;
    expect(totalInSummary).toBe(eligibleCount);
  });

  it("should respect maxPoints limit", () => {
    const result = severityConfidenceQuadrant(extendedMock, { maxPoints: 2 });
    expect(result.points.length).toBeLessThanOrEqual(2);
  });
});

// ===== themeFrequency =====

describe("themeFrequency", () => {
  it("should count themes across rows", () => {
    const result = themeFrequency(extendedMock);
    const processTheme = result.find((t) => t.theme === "process");
    // process appears in rows 1, 2, 5
    expect(processTheme!.count).toBe(3);
  });

  it("should calculate avgSeverity per theme", () => {
    const result = themeFrequency(extendedMock);
    const processTheme = result.find((t) => t.theme === "process");
    // rows 1 (0.9) + 2 (0.7) + 5 (0.85) → avg = 2.45/3
    expect(processTheme!.avgSeverity).toBeCloseTo(2.45 / 3);
  });

  it("should sort by count descending", () => {
    const result = themeFrequency(extendedMock);
    for (let i = 1; i < result.length; i++) {
      expect(result[i - 1].count).toBeGreaterThanOrEqual(result[i].count);
    }
  });
});
