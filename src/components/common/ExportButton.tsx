import type { SurveyRow } from "../../data/types/survey.types";

interface ExportButtonProps {
  data: SurveyRow[];
  filename?: string;
}

export function ExportButton({ data, filename = "anket-verileri" }: ExportButtonProps) {
  const exportToCSV = () => {
    if (data.length === 0) {
      alert("Dışa aktarmak için veri yok");
      return;
    }

    const headers = [
      "label_id",
      "survey_id",
      "özet",
      "duygudurumu",
      "aksiyon",
      "ciddiyet",
      "güven",
      "skor",
      "görüntülenme",
      "temalar"
    ];

    const rows = data.map((r) => [
      r.label_id,
      r.survey_id,
      `"${r.summary}"`,
      r.sentiment,
      r.action,
      r.severity.toFixed(2),
      r.confidence.toFixed(2),
      r.score.toFixed(2),
      r.should_display ? "evet" : "hayır",
      `"${r.themes.join("|")}"`
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportToJSON = () => {
    if (data.length === 0) {
      alert("Dışa aktarmak için veri yok");
      return;
    }

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="export-buttons">
      <button onClick={exportToCSV} className="btn btn-export">
        CSV İndir
      </button>
      <button onClick={exportToJSON} className="btn btn-export btn-export-json">
        JSON İndir
      </button>
    </div>
  );
}
