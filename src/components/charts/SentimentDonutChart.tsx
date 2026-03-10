import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

interface SentimentChartData {
  name: string;
  value: number;
}

interface SentimentDonutChartProps {
  data: SentimentChartData[];
}

const COLORS = ["#2e7d32", "#f9a825", "#c62828"];

export function SentimentDonutChart({ data }: SentimentDonutChartProps) {
  if (!data || data.length === 0) {
    return <p>Veri yok</p>;
  }

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => `${value} tepki`} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
