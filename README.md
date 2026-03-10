# Nedendy — Anket Analiz Platformu

> **"Ne Dendy?" modülü:** Anket katılımcılarından toplanan yanıtları analiz ederek yöneticilerin bir bakışta durumu kavrayabildiği, içgörü odaklı bir dashboard.
---

## Projeyi Çalıştırma

### Gereksinimler

- Node.js **v18+**
- npm **v9+**

### Kurulum

```bash
# 1. Bağımlılıkları yükle
npm install

# 2. Geliştirme sunucusunu başlat
npm run dev
# → http://localhost:5173 adresinde açılır

# 3. Production build
npm run build

# 4. Build önizleme
npm run preview
```

> Veri dosyası (`public/data/raw/data.csv`) proje içinde hazırdır, ekstra bir adıma gerek yoktur.

---

## Teknik Tercihler ve Nedenleri

| Tercih | Alternatifi | Neden bu? |
|--------|-------------|-----------|
| **React 18 + TypeScript (strict)** | Vue, Svelte | Bileşen mimarisi dashboard için ideal. TS strict modu, CSV'den gelen `sentiment`, `action` gibi alanların tip güvenliğini sağlıyor — runtime hatalarını daha yazmadan önlüyor. |
| **Vite** | Webpack, CRA | HMR ~500ms'de başlıyor. Büyük CSV ile çalışırken geliştirici döngüsü hızlı olmalı. Webpack'in konfigürasyon yükü bu ölçekte gereksiz. |
| **Recharts** | D3, Chart.js | React deklaratif yapısıyla uyumlu. `<ScatterChart>`, `<PieChart>`, `<AreaChart>` hazır bileşenlerle hızlı geliştirme. Heatmap için Recharts yetersiz kaldığından tablo + CSS çözümü uygulandı. |
| **PapaParse** | Manuel split/parse | CSV köşe durumları (quoted fields, BOM, encoding) elle çözmeyi riskli yapar. PapaParse production-tested, typed, 5 satır konfigürasyonla güvenilir sonuç. |
| **Saf CSS (token tabanlı)** | Tailwind, MUI | CSS custom properties (`--primary`, `--bg`, `--border`) ile tutarlı tema. Tailwind kurulum süresi bu zaman kısıtında verimsiz olurdu. |
| **useState + prop drilling** | Zustand, Redux | Filtre state'i tek component tree içinde yaşıyor. Global state yönetimine gerek kalmadı. Basit = bakımı kolay. |
| **Client-side filtreleme** | Backend API | ~1100 kayıt bellekte rahat. `useMemo` ile memoize edilmiş selectorler filtre değişiminde sadece etkilenen hesapları yeniden çalıştırıyor. |
| **Geçerli duygu bazlı metrikler** | Boş değerleri nötr saymak | CSV'de boş `sentiment` alanları bulunduğu için duygu kartları ve duygu bazlı grafikler sadece geçerli `positive / neutral / negative` kayıtlar üzerinden hesaplanır. Eksik kayıtlar ayrıca raporlanır. |

---

## Zaman Kısıtlaması Nedeniyle Yapılamayan Geliştirmeler

1. **Mobil responsive** — Masaüstü ve tablet optimize. 768px altında grid kırılmaları var ama yönetici aracı olduğu için masaüstü öncelikli.
2. **Sayfalama / sanal listeleme** — Aksiyon Merkezi ve tablolar şu an üst limitlerle çalışıyor. Veri hacmi büyürse gerçek pagination veya virtualized table gerekir.
3. **Katılımcı / soru bazlı özet görünüm** — Veri satır bazlı tutulduğu için aynı anket içinde çok sayıda soru-cevap kaydı var. Şu an filtreleme anket ve tek tarih seviyesinde; daha üst düzey aggregation ekranı eklenmedi.

---

## Proje Yapısı

```
datafors/
├── public/
│   ├── data/raw/data.csv        ← Ana veri kaynağı (CSV)
│   ├── nedendy.png              ← Kurumsal logo
│   └── favicon.svg
│
├── src/
│   ├── App.tsx                  ← Ana orchestrator: state, layout, 9 bölüm
│   ├── main.tsx                 ← React entry point
│   │
│   ├── components/
│   │   ├── charts/              ← Görselleştirmeler
│   │   │   ├── SentimentDonutChart.tsx    Duygu dağılımı (pasta)
│   │   │   ├── SeverityConfidenceQuadrant.tsx  Ciddiyet×Güven (scatter)
│   │   │   ├── ThemeCloudChart.tsx        Konu bulutu
│   │   │   ├── ThemeSentimentHeatmap.tsx  Konu×Duygu ısı haritası
│   │   │   └── TrendChart.tsx            Zaman trendi (area)
│   │   │
│   │   ├── common/              ← Yeniden kullanılabilir UI parçaları
│   │   │   ├── ErrorBoundary.tsx
│   │   │   ├── ExportButton.tsx
│   │   │   ├── FilterStatusBar.tsx
│   │   │   ├── InfoIcon.tsx
│   │   │   └── StatCard.tsx
│   │   │
│   │   ├── filters/             ← Filtreleme bileşenleri
│   │   │   ├── SurveyFilter.tsx          survey_id + tek tarih dropdown
│   │   │   └── AdvancedFilter.tsx        Duygu + Aksiyon + Arama
│   │   │
│   │   ├── insights/            ← Yönetici panelleri
│   │   │   ├── ExecutiveSummary.tsx       Üst düzey özet
│   │   │   └── ActionTrackerPanel.tsx    Acil takip durumu
│   │   │
│   │   └── tables/              ← Veri tabloları
│   │       ├── RiskInsightsTable.tsx      Risk kayıt listesi
│   │       └── ParticipantRiskTable.tsx   Katılımcı risk skoru
│   │
│   ├── data/
│   │   ├── types/survey.types.ts         TypeScript veri tipleri + sentiment_valid
│   │   ├── parsing/
│   │   │   ├── csvLoader.ts              fetch() ile CSV okuma
│   │   │   └── csvParser.ts              PapaParse ile dönüştürme + veri kalite normalizasyonu
│   │   ├── selectors/surveySelectors.ts  Saf fonksiyonlar (metrik, heatmap, quadrant, trend)
│   │   └── constants/surveyMapping.ts    Türkçe etiket eşlemeleri
│   │
│   ├── hooks/useSurveyData.ts   ← CSV yükleme hook'u
│   ├── state/filterStore.ts     ← Filtre state yönetimi (useState)
│   └── styles/                  ← Token tabanlı CSS
│       ├── tokens.css           ← Renk/font/spacing değişkenleri
│       ├── reset.css            ← CSS reset
│       ├── globals.css          ← Genel stiller
│       └── components.css       ← Bileşen stilleri
│
├── tests/
│   └── unit/                    ← Birim testleri (csvParser, selectors)
│
├── package.json
├── tsconfig.json
├── vite.config.ts
└── .gitignore
```

---

## Veri Akışı

```
CSV dosyası (public/data/raw/data.csv)
    ↓ fetch()
csvLoader.ts → csvParser.ts (PapaParse + normalize + sentiment_valid)
    ↓ SurveyRow[]
useSurveyData hook
    ↓
App.tsx (survey_id → tek tarih → diğer filtreler)
    ↓ useMemo + selector fonksiyonları
Bileşenler (charts, tables, insights)
```

Not: CSV'deki boş / geçersiz `sentiment` değerleri veri setinde tutulur ancak duygu bazlı KPI ve grafiklere dahil edilmez. Bu kayıtlar dashboard'da `Duygu Bilgisi Eksik` kartında ayrı gösterilir.

---

## Dashboard Bölümleri (Sırasıyla)

| # | Bölüm | Ne Gösterir | Yönetici İçin Değer |
|---|-------|-------------|---------------------|
| 1 | Yönetici Özet | Top 3 risk, top 3 tema, genel skor | 10 saniyede durum fotoğrafı |
| 2 | KPI Kartları | Geçerli duygu yanıtı, olumlu/nötr/olumsuz, acil takip, eksik duygu | Rakamsal özet + veri kalite görünürlüğü |
| 3 | Filtreler | Anket, tek tarih, duygu, aksiyon, metin arama | İstediğin günü ve kesiti gör |
| 4 | Duygu Dağılımı + Konu Bulutu | Pasta grafik + tema büyüklük/renk | Görsel panorama |
| 5 | Ciddiyet × Güven | 4 kadran scatter chart | Neye önce müdahale et |
| 6 | Konu × Duygu Haritası | Geçerli duygu kayıtlarından ısı haritası, olumsuz oranı | Hangi konu krizde |
| 7 | Aksiyon Merkezi | Acil takip, gözlemde, katılımcı riski (tab yapısı) | Kime ne iş ver |
| 8 | Trend | Tek tarih filtresine ve geçerli duygulara göre duygu + risk trendi | Aksiyonlar işe yarıyor mu |