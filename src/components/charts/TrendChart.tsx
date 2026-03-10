import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface TrendChartProps {
  data: Array<{
    period: string;
    positive?: number;
    neutral?: number;
    negative?: number;
    risks?: number;
  }>;
  type?: "sentiment" | "risk";
}

export function TrendChart({ data, type = "sentiment" }: TrendChartProps) {
  if (!data || data.length === 0) {
    return <p style={{ textAlign: "center", color: "var(--text-secondary)", padding: "2rem" }}>Trend verisi yok</p>;
  }

  if (type === "sentiment") {
    return (
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorPositive" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2e7d32" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#2e7d32" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorNeutral" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f9a825" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#f9a825" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorNegative" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#c62828" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#c62828" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="period" 
              angle={-45} 
              textAnchor="end" 
              height={80}
              interval="preserveStartEnd"
              tick={{ fontSize: 11 }}
            />
            <YAxis 
              label={{ value: 'Yanıt Sayısı', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }} 
              tick={{ fontSize: 11 }}
            />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey="positive" stroke="#2e7d32" fillOpacity={1} fill="url(#colorPositive)" name="Olumlu" />
            <Area type="monotone" dataKey="neutral" stroke="#f9a825" fillOpacity={1} fill="url(#colorNeutral)" name="Nötr" />
            <Area type="monotone" dataKey="negative" stroke="#c62828" fillOpacity={1} fill="url(#colorNegative)" name="Olumsuz" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="period" 
            angle={-45} 
            textAnchor="end" 
            height={80}
            interval="preserveStartEnd"
            tick={{ fontSize: 11 }}
          />
          <YAxis 
            label={{ value: 'Risk Sayısı', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }} 
            tick={{ fontSize: 11 }}
          />
          <Tooltip />
          <Legend />
          <Bar dataKey="risks" fill="#c62828" name="Takip Gereken Riskler" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
