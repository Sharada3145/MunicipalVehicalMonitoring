import { useEffect, useState } from 'react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import api from '../services/api';
import useVehicleStore from '../store/useVehicleStore';
import './AnalyticsDashboardPage.css';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899'];

export default function AnalyticsDashboardPage() {
  const { vehicles, fetchVehicles } = useVehicleStore();
  const [report, setReport] = useState(null);
  const [cargoStats, setCargoStats] = useState(null);
  const [period, setPeriod] = useState('weekly');

  useEffect(() => {
    fetchVehicles();
    api.get('/reports/performance').then(r => setReport(r.data)).catch(() => {});
    api.get('/cargo/stats').then(r => setCargoStats(r.data)).catch(() => {});
  }, []);

  const fuelByType = vehicles.reduce((acc, v) => {
    const existing = acc.find(x => x.type === v.vehicleType);
    if (existing) { existing.fuel += v.fuelLevel; existing.count++; }
    else acc.push({ type: v.vehicleType, fuel: v.fuelLevel, count: 1 });
    return acc;
  }, []).map(x => ({ ...x, avgFuel: Math.round(x.fuel / x.count) }));

  const speedDist = [
    { range: '0-30', count: vehicles.filter(v => v.speed <= 30).length },
    { range: '31-50', count: vehicles.filter(v => v.speed > 30 && v.speed <= 50).length },
    { range: '51-70', count: vehicles.filter(v => v.speed > 50 && v.speed <= 70).length },
    { range: '71-90', count: vehicles.filter(v => v.speed > 70 && v.speed <= 90).length },
    { range: '90+', count: vehicles.filter(v => v.speed > 90).length },
  ];

  const deliveryData = cargoStats?.statusStats?.map(s => ({
    name: s._id, value: s.count, weight: s.totalWeight?.toFixed(1)
  })) || [];

  const containerData = cargoStats?.containerStats?.map(s => ({
    name: s._id, count: s.count
  })) || [];

  const performanceData = report?.topVehicles?.map(v => ({
    name: v.vehicleNumber?.slice(-6),
    mileage: Math.round(v.mileage / 100),
    fuel: v.fuelLevel,
    speed: v.speed
  })) || [];

  const radarData = [
    { metric: 'Fuel Efficiency', value: 78 },
    { metric: 'On-Time Delivery', value: 85 },
    { metric: 'Speed Compliance', value: 72 },
    { metric: 'Route Adherence', value: 90 },
    { metric: 'Load Optimization', value: 65 },
    { metric: 'Fleet Utilization', value: 82 },
  ];

  const tooltipStyle = { background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)' };

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <h2>Fleet Analytics</h2>
        <div className="tabs">
          <button className={`tab ${period === 'daily' ? 'active' : ''}`} onClick={() => setPeriod('daily')}>Daily</button>
          <button className={`tab ${period === 'weekly' ? 'active' : ''}`} onClick={() => setPeriod('weekly')}>Weekly</button>
          <button className={`tab ${period === 'monthly' ? 'active' : ''}`} onClick={() => setPeriod('monthly')}>Monthly</button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-icon">📦</span>
          <div className="kpi-data">
            <span className="kpi-value">{deliveryData.find(d => d.name === 'delivered')?.value || 0}</span>
            <span className="kpi-label">Delivered</span>
          </div>
        </div>
        <div className="kpi-card">
          <span className="kpi-icon">🚚</span>
          <div className="kpi-data">
            <span className="kpi-value">{deliveryData.find(d => d.name === 'in-transit')?.value || 0}</span>
            <span className="kpi-label">In Transit</span>
          </div>
        </div>
        <div className="kpi-card">
          <span className="kpi-icon">⏳</span>
          <div className="kpi-data">
            <span className="kpi-value">{deliveryData.find(d => d.name === 'pending')?.value || 0}</span>
            <span className="kpi-label">Pending</span>
          </div>
        </div>
        <div className="kpi-card warn">
          <span className="kpi-icon">⚠️</span>
          <div className="kpi-data">
            <span className="kpi-value">{deliveryData.find(d => d.name === 'delayed')?.value || 0}</span>
            <span className="kpi-label">Delayed</span>
          </div>
        </div>
      </div>

      <div className="analytics-grid">
        {/* Delivery Status Pie */}
        <div className="card chart-card">
          <div className="card-header"><h3 className="card-title">Delivery Status</h3></div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={deliveryData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                {deliveryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Speed Distribution */}
        <div className="card chart-card">
          <div className="card-header"><h3 className="card-title">Speed Distribution (km/h)</h3></div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={speedDist}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="range" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" name="Vehicles" radius={[6, 6, 0, 0]}>
                {speedDist.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Fleet Performance Radar */}
        <div className="card chart-card">
          <div className="card-header"><h3 className="card-title">Fleet Performance Score</h3></div>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="var(--border-color)" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: 'var(--text-tertiary)', fontSize: 10 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'var(--text-tertiary)', fontSize: 9 }} />
              <Radar name="Score" dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Fuel by Vehicle Type */}
        <div className="card chart-card">
          <div className="card-header"><h3 className="card-title">Avg Fuel by Type</h3></div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={fuelByType} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis type="number" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} domain={[0, 100]} />
              <YAxis dataKey="type" type="category" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} width={65} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="avgFuel" name="Avg Fuel %" radius={[0, 6, 6, 0]}>
                {fuelByType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Performers */}
        <div className="card chart-card span-2">
          <div className="card-header"><h3 className="card-title">Top Vehicle Performance</h3></div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend formatter={(v) => <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{v}</span>} />
              <Line type="monotone" dataKey="mileage" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} name="Mileage (x100)" />
              <Line type="monotone" dataKey="fuel" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} name="Fuel %" />
              <Line type="monotone" dataKey="speed" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} name="Speed km/h" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Container Types */}
        <div className="card chart-card">
          <div className="card-header"><h3 className="card-title">Container Types</h3></div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={containerData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={3} dataKey="count" label>
                {containerData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend formatter={(v) => <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
