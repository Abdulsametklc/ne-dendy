export type Sentiment = "positive" | "neutral" | "negative";
export type Action = "follow_up" | "watch" | "ignore";

export interface SurveyRow {
  label_id: number;
  tenant_id?: number;
  survey_participation_id?: number;
  participant_id: number;
  survey_id: string;
  question_id?: number;
  evaluated_at?: string;
  summary: string;
  display_label: string;
  display_note?: string;
  sentiment: Sentiment;
  sentiment_valid?: boolean;
  action: Action;
  themes: string[];
  risk_flags?: string[];
  severity: number;
  confidence: number;
  score: number;
  should_display: boolean;
}

export interface DashboardMetrics {
  totalResponses: number;
  totalRows: number;
  invalidSentimentCount: number;
  avgScore: number;
  sentimentCounts: Record<Sentiment, number>;
  actionCounts: Record<Action, number>;
  riskCount: number;
}