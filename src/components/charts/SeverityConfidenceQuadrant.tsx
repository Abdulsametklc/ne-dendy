import {
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { SeverityConfidenceQuadrantResult } from "../../data/selectors/surveySelectors";

interface SeverityConfidenceQuadrantProps {
  data: SeverityConfidenceQuadrantResult;
}

const ACTION_COLOR: Record<string, string> = {
  follow_up: "#c62828",
  watch: "#f9a825",
  ignore: "#2e7d32"
};

export function SeverityConfidenceQuadrant({ data }: SeverityConfidenceQuadrantProps) {
  if (!data.points || data.points.length === 0) {
    return <p className="quadrant-empty">Quadrant analizi icin yeterli veri bulunamadi</p>;
  }

  return (
    <div className="quadrant-wrapper">
      <div className="quadrant-summary-grid">
        {data.summary.map((item) => (
          <div key={item.key} className="quadrant-summary-card">
            <div className="quadrant-summary-count">{item.count}</div>
            <div className="quadrant-summary-label">{item.label}</div>
          </div>
        ))}
      </div>

      <div className="quadrant-alert">
        Gizli Yüksek Risk (Gözlemde ama yüksek ciddiyet + güven): <strong>{data.hiddenHighRiskCount}</strong> kayıt
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height={330}>
          <ScatterChart margin={{ top: 16, right: 20, bottom: 8, left: 8 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              type="number"
              dataKey="confidence"
              name="Güven"
              domain={[0, 1]}
              tick={{ fontSize: 12 }}
              label={{ value: "Modelin Güveni →", position: "insideBottomRight", offset: -5 }}
            />
            <YAxis
              type="number"
              dataKey="severity"
              name="Ciddiyet"
              domain={[0, 1]}
              tick={{ fontSize: 12 }}
              width={60}
              label={{ value: "Ciddiyet →", angle: -90, position: "insideLeft", offset: 10, style: { fontSize: 12 } }}
            />
            <Tooltip
              formatter={(value: number, name: string) => [Number(value).toFixed(2), name]}
              labelFormatter={(_, payload) => {
                const point = payload?.[0]?.payload as { label?: string; participantId?: number } | undefined;
                if (!point) return "";
                return `${point.label ?? "Kayit"} | Katilimci #${point.participantId ?? "-"}`;
              }}
            />
            <Legend
              formatter={(value) => {
                const labels: Record<string, string> = {
                  follow_up: "Acil Takip",
                  watch: "Gözlemde",
                  ignore: "Bilgilendirici"
                };
                return labels[value] || value;
              }}
            />

            <ReferenceLine
              x={data.thresholds.confidence}
              stroke="#999"
              strokeDasharray="5 5"
              label={{ value: `Güven: ${data.thresholds.confidence.toFixed(1)}`, position: "top" }}
            />
            <ReferenceLine
              y={data.thresholds.severity}
              stroke="#999"
              strokeDasharray="5 5"
            />

            {Object.keys(ACTION_COLOR).map((action) => (
              <Scatter
                key={action}
                name={action}
                data={data.points.filter((p) => p.action === action)}
                fill={ACTION_COLOR[action]}
              />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
