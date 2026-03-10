import { useEffect, useState } from "react";
import { loadCsvText } from "../data/parsing/csvLoader";
import { parseSurveyCsv } from "../data/parsing/csvParser";
import type { SurveyRow } from "../data/types/survey.types";

interface UseSurveyDataResult {
  data: SurveyRow[];
  loading: boolean;
  error: string | null;
}

export function useSurveyData(csvPath = "/data/raw/data.csv"): UseSurveyDataResult {
  const [data, setData] = useState<SurveyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const text = await loadCsvText(csvPath);
        const parsed = parseSurveyCsv(text);
        if (isMounted) {
          setData(parsed);
          setError(null);
        }
      } catch (e) {
        if (isMounted) {
          setError(e instanceof Error ? e.message : "Bilinmeyen hata");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [csvPath]);

  return { data, loading, error };
}
