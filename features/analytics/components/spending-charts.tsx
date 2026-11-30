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

const CHART_COLORS = ['#00ca85', '#0e1c17', '#006b46', '#3b82f6', '#f59e0b', '#6366f1'];

export function SpendingCharts({
  byCategory,
  byMonth,
  topItems,
}: {
  byCategory: CategoryTotal[];
  byMonth: MonthlyTotal[];
  topItems: TopItemStat[];
}) {
  return (
    <div className="stack">
      <div className="charts-grid">
        {/* Category Breakdown */}
        <article className="card">
          <h3>Spending by Category (Rs.)</h3>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={byCategory}
                  dataKey="totalRs"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label={({ name, value }) => `${name}: Rs. ${Number(value).toLocaleString()}`}
                >
                  {byCategory.map((entry, idx) => (
                    <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => `Rs. ${Number(val).toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Monthly Trend */}
        <article className="card">
          <h3>Monthly Spending Trend (Rs.)</h3>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={byMonth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(val) => `Rs. ${Number(val).toLocaleString()}`} />
                <Bar dataKey="totalRs" name="Spent" fill="#006b46" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>

      {/* Top Purchased Items Table */}
      <article className="card stack">
        <h3>Most Purchased Items</h3>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Orders</th>
                <th>Total Spent</th>
              </tr>
            </thead>
            <tbody>
              {topItems.map((item) => (
                <tr key={`${item.categoryName}-${item.itemName}`}>
                  <td>
                    <strong>{item.itemName}</strong>
                  </td>
                  <td>{item.categoryName}</td>
                  <td>{item.count}</td>
                  <td>Rs. {item.totalRs.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  );
}