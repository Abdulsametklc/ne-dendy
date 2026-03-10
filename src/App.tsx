import { useMemo, useState } from "react";
import type { Action } from "./data/types/survey.types";

import { useSurveyData } from "./hooks/useSurveyData";
import { useFilterStore } from "./state/filterStore";
import {
  buildMetrics,
  filterBySurveyId,
  sentimentChartData,
  topRiskRows,
  themeFrequency,
  trendAnalysis,
  sentimentTrendData,
  riskSeverityTrend,
  actionTrackerAnalysis,
  themeSentimentHeatmap,
  participantRiskScores,
  severityConfidenceQuadrant,
} from "./data/selectors/surveySelectors";
import { SurveyFilter } from "./components/filters/SurveyFilter";
import { AdvancedFilter } from "./components/filters/AdvancedFilter";
import { StatCard } from "./components/common/StatCard";
import { ExportButton } from "./components/common/ExportButton";
import { ErrorBoundary, ErrorFallback } from "./components/common/ErrorBoundary";
import { SentimentDonutChart } from "./components/charts/SentimentDonutChart";
import { ThemeCloudChart } from "./components/charts/ThemeCloudChart";
import { TrendChart } from "./components/charts/TrendChart";
import { ThemeSentimentHeatmap } from "./components/charts/ThemeSentimentHeatmap";
import { SeverityConfidenceQuadrant } from "./components/charts/SeverityConfidenceQuadrant";
import { ExecutiveSummary } from "./components/insights/ExecutiveSummary";
import { RiskInsightsTable } from "./components/tables/RiskInsightsTable";
import { ParticipantRiskTable } from "./components/tables/ParticipantRiskTable";
import { ActionTrackerPanel } from "./components/insights/ActionTrackerPanel";
import { FilterStatusBar } from "./components/common/FilterStatusBar";
import { InfoIcon } from "./components/common/InfoIcon";

// Tab tipi: Aksiyon Merkezi için
type ActionTab = "follow_up" | "watch" | "participants";

const toDateKey = (evaluatedAt?: string): string | null => {
  if (!evaluatedAt) return null;
  const date = new Date(evaluatedAt);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
};

export default function App() {
  const { data, loading, error } = useSurveyData();
  const {
    filters,
    updateSurveyId,
    updateSelectedDate,
    updateSentiments,
    updateActions,
    updateSearchTerm,
    resetFilters,
  } = useFilterStore();

  // Aksiyon Merkezi aktif tab state'i
  const [actionTab, setActionTab] = useState<ActionTab>("follow_up");

  // Step 1: Survey ID filtresi
  const bysurvey = useMemo(
    () => filterBySurveyId(data, filters.surveyId),
    [data, filters.surveyId]
  );

  // Step 2: Tek tarih filtresi
  const byDate = useMemo(() => {
    if (filters.selectedDate === "all") return bysurvey;
    return bysurvey.filter((row) => toDateKey(row.evaluated_at) === filters.selectedDate);
  }, [bysurvey, filters.selectedDate]);

  // Step 3: Sentiment, action, search filtresi
  const filtered = useMemo(() => {
    let result = byDate;

    const availableActions = Array.from(new Set(byDate.map((r) => r.action)));
    const activeActions = filters.actions.filter((a) =>
      availableActions.includes(a)
    );

    if (filters.sentiments.length > 0) {
      result = result.filter(
        (r) => r.sentiment_valid !== false && filters.sentiments.includes(r.sentiment)
      );
    }

    if (
      activeActions.length > 0 &&
      activeActions.length < availableActions.length
    ) {
      result = result.filter((r) => activeActions.includes(r.action));
    }

    if (filters.searchTerm.trim()) {
      const term = filters.searchTerm.toLowerCase();
      result = result.filter(
        (r) =>
          r.summary.toLowerCase().includes(term) ||
          r.display_label.toLowerCase().includes(term) ||
          r.themes.some((t) => t.toLowerCase().includes(term))
      );
    }

    return result;
  }, [byDate, filters.sentiments, filters.actions, filters.searchTerm]);

  const availableActions = useMemo(() => {
    const order: Action[] = ["follow_up", "watch", "ignore"];
    const present = Array.from(
      new Set(bysurvey.map((r) => r.action))
    ) as Action[];
    return order.filter((action) => present.includes(action));
  }, [bysurvey]);

  // Step 3: Metrik hesaplamaları
  const metrics = useMemo(() => buildMetrics(filtered), [filtered]);
  const sentimentData = useMemo(() => sentimentChartData(metrics), [metrics]);
  const risks = useMemo(() => topRiskRows(filtered), [filtered]);
  const themes = useMemo(() => themeFrequency(filtered), [filtered]);
  const trends = useMemo(() => trendAnalysis(filtered, 8), [filtered]);
  const sentimentTrendData_ = useMemo(
    () => sentimentTrendData(trends),
    [trends]
  );
  const riskTrendData = useMemo(() => riskSeverityTrend(trends), [trends]);

  // Gelişmiş analizler
  const actionTracker = useMemo(
    () => actionTrackerAnalysis(filtered),
    [filtered]
  );
  const themeSentimentRows = useMemo(
    () => themeSentimentHeatmap(filtered, 12),
    [filtered]
  );
  const participantRiskRows = useMemo(
    () => participantRiskScores(filtered, 15),
    [filtered]
  );
  const severityConfidenceData = useMemo(
    () =>
      severityConfidenceQuadrant(filtered, {
        severityThreshold: 0.6,
        confidenceThreshold: 0.7,
        maxPoints: 150,
      }),
    [filtered]
  );

  // Follow-up ve watch kayıtları (Aksiyon Merkezi için)
  // ÖNEMLİ: risks yerine filtered kullan - topRiskRows limitlemek olmasın
  const followUpRows = useMemo(
    () => filtered.filter((r) => r.action === "follow_up" && r.should_display).slice(0, 50),
    [filtered]
  );
  const watchRows = useMemo(
    () => filtered.filter((r) => r.action === "watch" && r.should_display).slice(0, 50),
    [filtered]
  );

  // Hata / yükleme ekranları
  if (error) {
    return (
      <main className="page">
        <ErrorFallback
          error={new Error(error)}
          resetError={() => window.location.reload()}
        />
      </main>
    );
  }

  if (loading) {
    return (
      <main className="page">
        <div style={{ textAlign: "center", padding: "3rem" }}>
          <div className="spinner"></div>
          <p style={{ marginTop: "1rem" }}>Veriler yükleniyor...</p>
        </div>
      </main>
    );
  }

  return (
    <ErrorBoundary fallback={ErrorFallback}>
      <main className="page">

        {/* ─────────────────────────────────────────
            1. HEADER
        ───────────────────────────────────────── */}
        <header className="header">
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <img src="/nedendy.png" alt="Nedendy" style={{ height: "36px", objectFit: "contain" }} />
            <div>
              <h1>Ne Dendy? Anket Analiz Platformu</h1>
              <p style={{ marginTop: "0.25rem", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                {filtered.length} / {data.length} yanıt görüntüleniyor
              </p>
            </div>
          </div>
          <ExportButton data={filtered} filename={`anket-${filters.surveyId}`} />
        </header>

        {/* Aktif Filtre Özeti */}
        <FilterStatusBar
          surveyId={filters.surveyId}
          selectedDate={filters.selectedDate}
          sentiments={filters.sentiments}
          actions={filters.actions}
          searchTerm={filters.searchTerm}
          filteredCount={filtered.length}
          totalCount={data.length}
          onReset={resetFilters}
        />

        {/* ─────────────────────────────────────────
            2. EXECUTIVE SUMMARY — "Durum nedir?"
            Yönetici sayfayı açar açmaz durumu görür.
        ───────────────────────────────────────── */}
        <ExecutiveSummary rows={filtered} />

        {/* ─────────────────────────────────────────
            3. CORE KPI CARDS
            Sayılar, özet bağlamıyla.
        ───────────────────────────────────────── */}
        <section className="kpis">
          <StatCard label="Geçerli Duygu Yanıtı" value={metrics.totalResponses} />
          <StatCard label="Ortalama Skor" value={metrics.avgScore.toFixed(2)} />
          <StatCard
            label="Olumlu Yanıt"
            value={metrics.sentimentCounts.positive}
            variant="default"
          />
          <StatCard
            label="Nötr Yanıt"
            value={metrics.sentimentCounts.neutral}
            variant="default"
          />
          <StatCard
            label="Olumsuz Yanıt"
            value={metrics.sentimentCounts.negative}
            variant={
              metrics.sentimentCounts.negative > metrics.totalResponses * 0.3
                ? "danger"
                : "default"
            }
          />
          <StatCard
            label="Acil Takip Gerekli"
            value={metrics.riskCount}
            variant={metrics.riskCount > 0 ? "warning" : "default"}
          />
          <StatCard
            label="Duygu Bilgisi Eksik"
            value={metrics.invalidSentimentCount}
            variant={metrics.invalidSentimentCount > 0 ? "warning" : "default"}
          />
        </section>

        {/* ─────────────────────────────────────────
            4. FİLTRELER
            KPI'ları gördükten sonra drill-down için.
        ───────────────────────────────────────── */}
        <SurveyFilter
          data={data}
          value={filters.surveyId}
          selectedDate={filters.selectedDate}
          onChange={updateSurveyId}
          onDateChange={updateSelectedDate}
        />
        <AdvancedFilter
          sentiments={filters.sentiments}
          actions={filters.actions}
          availableActions={availableActions}
          onSentimentChange={updateSentiments}
          onActionChange={updateActions}
          onSearchChange={updateSearchTerm}
        />
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "1.5rem" }}>
          <button onClick={resetFilters} className="btn btn-secondary">
            Filtreleri Sıfırla
          </button>
        </div>

        {/* ─────────────────────────────────────────
            5. GENEL PANORAMA
            Duygu dağılımı + Tema bulutu yan yana.
        ───────────────────────────────────────── */}
        <section
          className="grid"
          style={{
            gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
            gap: "1.5rem",
            marginBottom: "2rem",
          }}
        >
          <article className="card">
            <h2>
              Duygu Durumu Dağılımı
              <InfoIcon
                title="Neden Bu Grafik?"
                description="Toplam yanıtların ne kadarı olumlu, nötr, olumsuz? Dönut grafik hızlı kıyaslama sağlar."
              />
            </h2>
            <SentimentDonutChart data={sentimentData} />
          </article>
          <article className="card">
            <h2>
              Sık Geçen Konular
              <InfoIcon
                title="Bu Bulut Ne Gösteriyor?"
                description="Büyük yazı = sık geçen konular. Koyu renk = ciddi sorun riski. Açık renk = hafif."
              />
            </h2>
            <ThemeCloudChart themes={themes} />
          </article>
        </section>

        {/* ─────────────────────────────────────────
            6. ÖNCE NEREYƏ BAKMALIYIM?
            Severity × Confidence Quadrant — en karar
            verdirici grafik, üst sıraya alındı.
        ───────────────────────────────────────── */}
        <section className="card" style={{ marginBottom: "1.5rem" }}>
          <h2>
            Ciddiyet × Güven Analizi
            <InfoIcon
              title="Bu Harita Nasıl Okunur?"
              description="Yatay eksen: Modelin güveni (seçim gücü). Dikey eksen: Sorununun ciddiyet (önemlilik). Sağ üst köşe = acil müdahale. Sol üst = doğrulanmalı. Sağ alt = izleme. Sol alt = sonraya alınabilir."
            />
          </h2>
          <SeverityConfidenceQuadrant data={severityConfidenceData} />
        </section>

        {/* ─────────────────────────────────────────
            7. HANGİ KONUDA SORUN VAR?
            Tema × Sentiment Heatmap
        ───────────────────────────────────────── */}
        <section className="card" style={{ marginBottom: "1.5rem" }}>
          <h2>
            Konu × Duygu Haritası
            <InfoIcon
              title="Harita Nasıl Okunur?"
              description="Her satır bir konu. Yeşil = olumlu geri bildirim. Sarı = tarafsız. Kırmızı = olumsuz (sorun). Hücrenin koyu rengi = çok kayıt. Olumsuz Oranı sütununa bakın. %50+ kırmızı = acil."
            />
          </h2>
          <ThemeSentimentHeatmap rows={themeSentimentRows} />
        </section>

        {/* ─────────────────────────────────────────
            8. AKSİYON MERKEZİ (TAB YAPISI)
            Follow-up / Watch / Katılımcı Riski
            tek çatı altında, sayfa uzamıyor.
        ───────────────────────────────────────── */}
        <section className="card" style={{ marginBottom: "1.5rem" }}>
          <h2>
            Aksiyon Merkezi
            <InfoIcon
              title="Buraya Neden Bakmalıyım?"
              description="Günlük yapılacak işler (Acil Takip), yakında yapılacaklar (Gözlemde), ve riskli kişiler burada toplanmıştır."
            />
          </h2>

          {/* Tab Bar */}
          <div
            style={{
              display: "flex",
              gap: "0.5rem",
              borderBottom: "2px solid var(--border)",
              marginBottom: "1.5rem",
              marginTop: "1rem",
            }}
          >
            {(
              [
                { key: "follow_up", label: `Acil Takip (${followUpRows.length})` },
                { key: "watch",     label: `Gözlemde (${watchRows.length})` },
                { key: "participants", label: `Katılımcı Riski` },
              ] as { key: ActionTab; label: string }[]
            ).map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setActionTab(key)}
                style={{
                  padding: "0.5rem 1rem",
                  border: "none",
                  borderBottom: actionTab === key
                    ? "2px solid var(--accent, #e55)"
                    : "2px solid transparent",
                  background: "none",
                  cursor: "pointer",
                  fontWeight: actionTab === key ? 700 : 400,
                  color: actionTab === key
                    ? "var(--accent, #e55)"
                    : "var(--text-secondary)",
                  fontSize: "0.9rem",
                  transition: "all 0.15s",
                  marginBottom: "-2px",
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Tab İçerikleri */}
          {actionTab === "follow_up" && (
            <article className="card action-tracker-card action-tracker-card--warning">
              <h2>[AÇIK] Acil Takip Durumu</h2>
              <ActionTrackerPanel data={actionTracker} />
              <RiskInsightsTable rows={followUpRows} maxRows={12} />
            </article>
          )}
          {actionTab === "watch" && (
            <RiskInsightsTable rows={watchRows} maxRows={12} />
          )}
          {actionTab === "participants" && (
            <ParticipantRiskTable rows={participantRiskRows} />
          )}
        </section>

        {/* ─────────────────────────────────────────
            9. GİDİŞAT NASIL? (TREND)
            En alta — geçmiş bağlamı, karar sonrası.
        ───────────────────────────────────────── */}
        <section className="chart-section" style={{ marginBottom: "2rem" }}>
          <h2>
            Zaman İçinde Gidişat
            <InfoIcon
              title="Trend Neden Önemli?"
              description="Bugün verdiğimiz karar etkili mi? Olumsuz yanıtlar azalıyor mu, artıyor mu? Takip edin."
            />
          </h2>
          <div
            className="grid"
            style={{
              gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
              gap: "1.5rem",
            }}
          >
            <article className="card">
              <h3>Duygu Durumu Trendi</h3>
              <TrendChart data={sentimentTrendData_} type="sentiment" />
            </article>
            <article className="card">
              <h3>Risk Ciddiyet Trendi</h3>
              <TrendChart data={riskTrendData} type="risk" />
            </article>
          </div>
        </section>

        {/* ─────────────────────────────────────────
            FOOTER
        ───────────────────────────────────────── */}
        <footer
          style={{
            marginTop: "3rem",
            paddingTop: "2rem",
            borderTop: "1px solid var(--border)",
            textAlign: "center",
            color: "var(--text-secondary)",
            fontSize: "0.85rem",
          }}
        >
          <p>Ne Dendy? Anket Analiz Platformu | {new Date().getFullYear()}</p>
        </footer>
      </main>
    </ErrorBoundary>
  );
}