import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import useVehicleStore from '../store/useVehicleStore';
import useAlertStore from '../store/useAlertStore';
import api from '../services/api';
import { formatTimeAgo, getStatusColor, getVehicleIcon, getSeverityIcon } from '../utils/formatters';
import './DashboardPage.css';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export default function DashboardPage() {
  const { vehicles, fetchVehicles, stats, fetchStats } = useVehicleStore();
  const { alerts, fetchAlerts, unacknowledgedCount } = useAlertStore();
  const [summary, setSummary] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchVehicles();
    fetchStats();
    fetchAlerts();
    api.get('/reports/summary').then(r => setSummary(r.data)).catch(() => {});
  }, []);

  const statusData = stats ? [
    { name: 'Active', value: stats.active, color: '#10b981' },
    { name: 'Idle', value: stats.idle, color: '#f59e0b' },
    { name: 'Maintenance', value: stats.maintenance, color: '#06b6d4' },
    { name: 'Offline', value: stats.offline, color: '#ef4444' },
  ] : [];

  const typeData = stats?.typeDistribution?.map(t => ({
    name: t._id, count: t.count
  })) || [];

  const fuelData = vehicles.slice(0, 15).map(v => ({
    name: v.vehicleNumber?.slice(-4),
    fuel: v.fuelLevel,
    speed: v.speed
  }));

  const distData = vehicles.slice(0, 10).map(v => ({
    name: v.vehicleNumber?.slice(-6),
    distance: Math.round(v.mileage / 1000)
  }));

  const recentAlerts = alerts.filter(a => !a.acknowledged).slice(0, 6);

  return (
    <div className="dashboard">
      {/* Stats Row */}
      <div className="stats-grid">
        <div className="stat-card" onClick={() => navigate('/tracking')}>
          <div className="stat-icon blue">🚛</div>
          <div className="stat-info">
            <span className="stat-label">Total Vehicles</span>
            <span className="stat-value">{stats?.total || 0}</span>
            <span className="stat-change up">↑ {stats?.active || 0} active</span>
          </div>
        </div>

        <div className="stat-card" onClick={() => navigate('/tracking')}>
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <span className="stat-label">Active Now</span>
            <span className="stat-value">{stats?.active || 0}</span>
            <span className="stat-change up">↑ On route</span>
          </div>
        </div>

        <div className="stat-card" onClick={() => navigate('/routes')}>
          <div className="stat-icon purple">🗺️</div>
          <div className="stat-info">
            <span className="stat-label">Total Routes</span>
            <span className="stat-value">{summary?.routes?.total || 0}</span>
            <span className="stat-change up">Optimized</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon cyan">⛽</div>
          <div className="stat-info">
            <span className="stat-label">Avg Fuel Level</span>
            <span className="stat-value">{summary?.avgFuelLevel || stats?.avgFuel?.toFixed(0) || 0}%</span>
            <span className="stat-change down">Fleet average</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon yellow">⚡</div>
          <div className="stat-info">
            <span className="stat-label">Avg Speed</span>
            <span className="stat-value">{stats?.avgSpeed?.toFixed(0) || 0}</span>
            <span className="stat-change up">km/h</span>
          </div>
        </div>

        <div className="stat-card" onClick={() => {}}>
          <div className="stat-icon red">🔔</div>
          <div className="stat-info">
            <span className="stat-label">Active Alerts</span>
            <span className="stat-value">{unacknowledgedCount}</span>
            <span className="stat-change down">Unresolved</span>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="dashboard-grid">
        {/* Vehicle Status Pie */}
        <div className="card chart-card">
          <div className="card-header">
            <h3 className="card-title">Fleet Status</h3>
            <span className="badge badge-active badge-pulse"><span className="badge-dot"></span> Live</span>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value" stroke="none">
                  {statusData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                <Legend formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fuel & Speed Chart */}
        <div className="card chart-card span-2">
          <div className="card-header">
            <h3 className="card-title">Fuel & Speed Overview</h3>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={fuelData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                <Bar dataKey="fuel" fill="#6366f1" radius={[4, 4, 0, 0]} name="Fuel %" />
                <Bar dataKey="speed" fill="#10b981" radius={[4, 4, 0, 0]} name="Speed km/h" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Alerts */}
        <div className="card alerts-card">
          <div className="card-header">
            <h3 className="card-title">Recent Alerts</h3>
            <span className="badge badge-offline">{unacknowledgedCount} new</span>
          </div>
          <div className="alerts-list">
            {recentAlerts.length === 0 ? (
              <div className="empty-state">
                <span className="empty-state-icon">✅</span>
                <span className="empty-state-text">No active alerts</span>
              </div>
            ) : (
              recentAlerts.map((alert) => (
                <div key={alert._id} className={`alert-item ${alert.severity}`}>
                  <div className="alert-icon">{getSeverityIcon(alert.severity)}</div>
                  <div>
                    <p className="alert-message">{alert.message}</p>
                    <span className="alert-time">{formatTimeAgo(alert.createdAt)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Distance Chart */}
        <div className="card chart-card">
          <div className="card-header">
            <h3 className="card-title">Distance Covered (K km)</h3>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={distData}>
                <defs>
                  <linearGradient id="distGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                <Area type="monotone" dataKey="distance" stroke="#8b5cf6" fill="url(#distGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Vehicle Type Distribution */}
        <div className="card chart-card">
          <div className="card-header">
            <h3 className="card-title">Vehicle Types</h3>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={typeData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis type="number" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
                <YAxis dataKey="name" type="category" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} width={70} />
                <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]} name="Count">
                  {typeData.map((entry, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Vehicle List */}
      <div className="card vehicle-table-card">
        <div className="card-header">
          <h3 className="card-title">Fleet Overview</h3>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/tracking')}>View All →</button>
        </div>
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Driver</th>
                <th>Type</th>
                <th>Status</th>
                <th>Speed</th>
                <th>Fuel</th>
                <th>Location</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.slice(0, 10).map((v) => (
                <tr key={v._id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/vehicle/${v._id}`)}>
                  <td><strong>{v.vehicleNumber}</strong></td>
                  <td>{v.driverName}</td>
                  <td>{getVehicleIcon(v.vehicleType)} {v.vehicleType}</td>
                  <td><span className={`badge ${getStatusColor(v.status)}`}><span className="badge-dot"></span> {v.status}</span></td>
                  <td>{v.speed} km/h</td>
                  <td>
                    <div className="fuel-cell">
                      <div className="progress-bar" style={{ width: 60 }}>
                        <div className={`progress-fill ${v.fuelLevel > 50 ? 'green' : v.fuelLevel > 20 ? 'yellow' : 'red'}`} style={{ width: `${v.fuelLevel}%` }}></div>
                      </div>
                      <span>{v.fuelLevel}%</span>
                    </div>
                  </td>
                  <td style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)' }}>
                    {v.currentLocation?.lat?.toFixed(2)}°, {v.currentLocation?.lng?.toFixed(2)}°
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
