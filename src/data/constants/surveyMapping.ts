// Survey ID mapping: Timestamp-based IDs to human-readable names
export const SURVEY_NAMES: Record<string, string> = {
  survey_1: "Çalışan Memnuniyeti Anketi - Q1 2024",
  survey_2: "Müşteri Deneyimi Araştırması - Şubat 2024",
  survey_3: "Ürün Geri Bildirim Anketi - Mart 2024",
  survey_4: "Hizmet Kalitesi Değerlendirmesi - Q1 2024",
  survey_5: "360 Derece Performans Anketi - 2024"
};

/**
 * Converts survey ID to display name
 * For timestamp-based IDs (13 digits), converts to readable date
 */
export function getSurveyDisplayName(surveyId: string): string {
  // Check if it's a predefined name
  if (SURVEY_NAMES[surveyId]) {
    return SURVEY_NAMES[surveyId];
  }

  // If it's a timestamp (13-digit number), convert to date
  if (/^\d{13}$/.test(surveyId)) {
    const timestamp = parseInt(surveyId, 10);
    const date = new Date(timestamp);
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    return `Anket - ${date.toLocaleDateString('tr-TR', options)}`;
  }

  // Fallback
  const match = surveyId.match(/\d+/);
  return match ? `Anket ${match[0]}` : "Anket";
}

// Sentiment labels (Türkçe yazım kuralına uygun: ayrı yazılır)
export const SENTIMENT_LABELS: Record<string, string> = {
  positive: "Olumlu",
  neutral: "Nötr", 
  negative: "Olumsuz"
};

// Action priority labels
export const ACTION_LABELS: Record<string, string> = {
  follow_up: "Acil Takip",
  watch: "İzle",
  ignore: "Bilgilendirici"
};

// Theme labels: Technical codes to professional Turkish descriptions
export const THEME_LABELS: Record<string, string> = {
  // Core business themes
  process: "Süreç Yönetimi",
  tools_systems: "Araçlar & Sistemler",
  communication: "İletişim",
  leadership: "Liderlik & Yönetim",
  teamwork: "Takım Çalışması",
  compensation: "Ücret & Yan Haklar",
  career_development: "Kariyer Gelişimi",
  work_life_balance: "İş-Yaşam Dengesi",
  training: "Eğitim & Gelişim",
  management: "Yönetim Yaklaşımı",
  
  // Service quality themes  
  service_quality: "Hizmet Kalitesi",
  customer_service: "Müşteri Hizmetleri",
  product_quality: "Ürün Kalitesi",
  delivery: "Teslimat & Planlama",
  pricing: "Fiyatlandırma",
  support: "Destek Hizmetleri",
  
  // Work environment
  workplace: "Çalışma Ortamı",
  culture: "Kurumsal Kültür",
  values: "Değerler & Etik",
  recognition: "Tanınma & Takdir",
  autonomy: "Özerklik",
  innovation: "İnovasyon",
  
  // Common negative themes
  dissatisfaction: "Memnuniyetsizlik",
  complaint: "Şikayet",
  issue: "Sorun",
  concern: "Endişe",
  
  // Fallback
  other: "Diğer"
};

/**
 * Converts technical theme code to display label
 */
export function getThemeDisplayName(theme: string): string {
  return THEME_LABELS[theme] || theme
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

const EN_TR_RISK_LABEL_MAP: Record<string, string> = {
  "dissatisfaction with service quality": "Hizmet Kalitesinden Memnuniyetsizlik",
  "poor work environment": "Olumsuz Calisma Ortami Algisi",
  "service quality and speed concerns": "Hizmet Kalitesi ve Hiz Konusunda Endiseler",
  "positive communication and support": "Iletisim ve Destek Sureclerinde Olumlu Geri Bildirim",
  "neutral feedback on service value": "Hizmet Degerine Iliskin Notr Geri Bildirim",
  "perceived lack of employee expertise": "Calisan Yetkinligi Algisinda Eksiklik",
  "communication issue with a colleague": "Ekip Ici Iletisim Sorunu",
  "service quality needs improvement": "Hizmet Kalitesinde Iyilestirme Ihtiyaci",
  "product functionality dissatisfaction": "Urun Islevselligine Iliskin Memnuniyetsizlik"
};

const ENGLISH_HINT = /\b(the|and|with|quality|service|work|environment|communication|issue|feedback|participant|respondent|employee|concerns|improvement|product|functionality|dissatisfaction)\b/i;
const TURKISH_HINT = /[çğıöşüÇĞİÖŞÜ]|\b(katilimci|hizmet|iletisim|surec|memnuniyet|olumsuz|calisan|gelisim)\b/i;

function normalizeAscii(text: string): string {
  return text
    .toLocaleLowerCase("en-US")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isLikelyTurkishText(text: string): boolean {
  if (!text) return false;
  return TURKISH_HINT.test(text) && !ENGLISH_HINT.test(text);
}

export function getLocalizedRiskTitle(params: {
  summary?: string;
  displayLabel?: string;
  themes?: string[];
  sentiment?: string;
}): string {
  const summary = (params.summary ?? "").trim();
  const displayLabel = (params.displayLabel ?? "").trim();

  if (isLikelyTurkishText(summary)) return summary;
  if (isLikelyTurkishText(displayLabel)) return displayLabel;

  const mappedFromLabel = EN_TR_RISK_LABEL_MAP[normalizeAscii(displayLabel)];
  if (mappedFromLabel) return mappedFromLabel;

  const mappedFromSummary = EN_TR_RISK_LABEL_MAP[normalizeAscii(summary)];
  if (mappedFromSummary) return mappedFromSummary;

  const primaryTheme = params.themes && params.themes.length > 0
    ? getThemeDisplayName(params.themes[0]).toLocaleLowerCase("tr-TR")
    : "genel deneyim";

  const sentimentLabel =
    params.sentiment === "negative"
      ? "olumsuz"
      : params.sentiment === "positive"
        ? "olumlu"
        : "notr";

  return `${primaryTheme} konusunda ${sentimentLabel} geri bildirim`;
}
