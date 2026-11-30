'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import './spending-charts.css';

export interface CategoryTotal {
  name: string;
  totalRs: number;
}

export interface MonthlyTotal {
  month: string;
  totalRs: number;
}

export interface TopItemStat {
  itemName: string;
  categoryName: string;
  count: number;
  totalRs: number;
}

const CHART_COLORS = [
  '#7A1B2D', // Oxblood (Primary)
  '#140F10', // Ink
  '#B85D3B', // Warm Terracotta
  '#236B48', // Deep Forest
  '#9A7228', // Ledger Ochre
  '#5C4F52', // Warm Slate
];

const TOOLTIP_STYLE = {
  backgroundColor: '#FAF7F2',
  border: '1.5px solid #140F10',
  borderRadius: '10px',
  boxShadow: '3px 3px 0px #140F10',
  color: '#140F10',
  fontSize: '0.825rem',
  fontWeight: 600,
};

export function SpendingCharts({
  byCategory,
  byMonth,
  topItems,
}: {
  byCategory: CategoryTotal[];
  byMonth: MonthlyTotal[];
  topItems: TopItemStat[];
}) {
  const grandTotalRs = byCategory.reduce((sum, item) => sum + item.totalRs, 0);

  return (
    <div className="pt-stack">
      <div className="analytics-charts-grid">
        {/* Category Breakdown Donut + Legend */}
        <article className="pt-card analytics-chart-card">
          <div className="analytics-card-header">
            <div>
              <h3>Spending by Category</h3>
              <p className="analytics-card-sub">Share of total Foodpanda spend</p>
            </div>
            <span className="pt-badge pt-badge-oxblood pt-amount">
              Rs. {grandTotalRs.toLocaleString('en-PK')}
            </span>
          </div>

          <div className="analytics-donut-layout">
            <div className="analytics-donut-canvas">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={byCategory}
                    dataKey="totalRs"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={2}
                    stroke="#FAF7F2"
                    strokeWidth={2}
                  >
                    {byCategory.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    formatter={(val) => [`Rs. ${Number(val).toLocaleString('en-PK')}`, 'Spent']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <ul className="analytics-legend-list">
              {byCategory.map((entry, idx) => {
                const pct =
                  grandTotalRs > 0 ? Math.round((entry.totalRs / grandTotalRs) * 100) : 0;

                return (
                  <li key={entry.name} className="analytics-legend-item">
                    <span className="analytics-legend-left">
                      <span
                        className="analytics-legend-dot"
                        style={{
                          backgroundColor: CHART_COLORS[idx % CHART_COLORS.length],
                        }}
                      />
                      <span className="analytics-legend-name">{entry.name}</span>
                    </span>
                    <span className="analytics-legend-right pt-amount">
                      <strong>Rs. {entry.totalRs.toLocaleString('en-PK')}</strong>
                      <small>{pct}%</small>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </article>

        {/* Monthly Trend Bar Chart */}
        <article className="pt-card analytics-chart-card">
          <div className="analytics-card-header">
            <div>
              <h3>Monthly Spending Trend</h3>
              <p className="analytics-card-sub">Chronological postpaid outflow (Rs.)</p>
            </div>
          </div>

          <div className="analytics-bar-canvas">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={byMonth} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="rgba(20, 15, 16, 0.12)"
                />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#5C4F52', fontSize: 12 }}
                  axisLine={{ stroke: 'rgba(20, 15, 16, 0.25)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#5C4F52', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(122, 27, 45, 0.06)' }}
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(val) => [`Rs. ${Number(val).toLocaleString('en-PK')}`, 'Spent']}
                />
                <Bar
                  dataKey="totalRs"
                  name="Spent"
                  fill="#7A1B2D"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={44}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>

      {/* Top Purchased Items Table */}
      <article className="pt-card analytics-table-card">
        <div className="pt-row-between analytics-table-header">
          <div>
            <h3>Most Purchased Items</h3>
            <p className="analytics-card-sub">Ranked by cumulative postpaid spend</p>
          </div>
          <span className="pt-label pt-amount">{topItems.length} Unique Items</span>
        </div>

        <div className="pt-table-wrap">
          <table className="pt-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th className="analytics-col-num">Orders</th>
                <th className="analytics-col-num">Total Spent</th>
              </tr>
            </thead>
            <tbody>
              {topItems.map((item) => (
                <tr key={`${item.categoryName}-${item.itemName}`}>
                  <td className="analytics-cell-item">
                    <strong>{item.itemName}</strong>
                  </td>
                  <td>
                    <span className="analytics-category-pill">{item.categoryName}</span>
                  </td>
                  <td className="analytics-col-num pt-amount">{item.count}</td>
                  <td className="analytics-col-num analytics-col-amount pt-amount">
                    <strong>Rs. {item.totalRs.toLocaleString('en-PK')}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  );
}