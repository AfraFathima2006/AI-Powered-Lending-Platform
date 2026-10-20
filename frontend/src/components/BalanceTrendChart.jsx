import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

function BalanceTrendChart({ data }) {
  return (
    <div className="chart-wrapper">
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#B8862B" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#B8862B" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#DDE2E6" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12, fontFamily: "IBM Plex Mono" }} axisLine={{ stroke: "#DDE2E6" }} tickLine={false} />
          <YAxis
            tick={{ fontSize: 12, fontFamily: "IBM Plex Mono" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
          />
          <Tooltip
            contentStyle={{ fontFamily: "Inter", fontSize: "0.85rem", border: "1px solid #DDE2E6", borderRadius: "6px" }}
            formatter={(value) => [`AED ${value.toLocaleString()}`, "Balance"]}
          />
          <Area type="monotone" dataKey="balance" stroke="#B8862B" strokeWidth={2.5} fill="url(#balanceFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default BalanceTrendChart;