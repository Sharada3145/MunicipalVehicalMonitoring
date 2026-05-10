import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Polyline } from 'react-leaflet';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import L from 'leaflet';
import api from '../services/api';
import { getStatusColor, getVehicleIcon, formatDate, formatDistance } from '../utils/formatters';
import 'leaflet/dist/leaflet.css';
import './VehicleDetailsPage.css';

export default function VehicleDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [tracking, setTracking] = useState([]);
  const [cargo, setCargo] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    Promise.all([
      api.get(`/vehicles/${id}`),
      api.get(`/tracking/${id}?limit=100`),
      api.get(`/cargo?search=`),
    ]).then(([vRes, tRes, cRes]) => {
      setVehicle(vRes.data);
      setTracking(tRes.data);
      const vehicleCargo = (cRes.data || []).filter(c => c.vehicleId?._id === id || c.vehicleId === id);
      setCargo(vehicleCargo);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-overlay"><div className="spinner"></div></div>;
  if (!vehicle) return <div className="empty-state"><span className="empty-state-icon">🚫</span><span className="empty-state-text">Vehicle not found</span></div>;

  const trackingData = tracking.slice(0, 30).reverse().map((t, i) => ({
    time: i, speed: t.speed, fuel: t.fuelLevel
  }));

  const routePath = tracking.filter(t => t.latitude && t.longitude).map(t => [t.latitude, t.longitude]);

  const vIcon = L.divIcon({
    className: 'vehicle-marker-icon',
    html: `<div style="width:40px;height:40px;border-radius:50%;background:#6366f1;border:3px solid white;display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 3px 12px rgba(0,0,0,0.3);">${getVehicleIcon(vehicle.vehicleType)}</div>`,
    iconSize: [40, 40], iconAnchor: [20, 20],
  });

  const tooltipStyle = { background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)' };

  return (
    <div className="vehicle-details">
      <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Back</button>

      <div className="vd-header-card card">
        <div className="vd-header">
          <div className="vd-avatar">{getVehicleIcon(vehicle.vehicleType)}</div>
          <div className="vd-info">
            <h2>{vehicle.vehicleNumber}</h2>
            <p>{vehicle.driverName} • {vehicle.driverPhone}</p>
            <span className={`badge ${getStatusColor(vehicle.status)} badge-pulse`}><span className="badge-dot"></span> {vehicle.status}</span>
          </div>
          <div className="vd-quick-stats">
            <div className="vd-qs"><span className="vd-qs-val">⚡ {vehicle.speed}</span><span className="vd-qs-label">km/h</span></div>
            <div className="vd-qs"><span className="vd-qs-val">⛽ {vehicle.fuelLevel}%</span><span className="vd-qs-label">Fuel</span></div>
            <div className="vd-qs"><span className="vd-qs-val">📏 {formatDistance(vehicle.mileage)}</span><span className="vd-qs-label">Mileage</span></div>
            <div className="vd-qs"><span className="vd-qs-val">🌡️ {vehicle.engineTemp}°C</span><span className="vd-qs-label">Engine</span></div>
          </div>
        </div>
      </div>

      <div className="tabs" style={{ marginBottom: 'var(--space-md)' }}>
        <button className={`tab ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>Overview</button>
        <button className={`tab ${tab === 'tracking' ? 'active' : ''}`} onClick={() => setTab('tracking')}>Tracking</button>
        <button className={`tab ${tab === 'cargo' ? 'active' : ''}`} onClick={() => setTab('cargo')}>Cargo</button>
      </div>

      {tab === 'overview' && (
        <div className="vd-grid">
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 'var(--space-md)' }}>Vehicle Info</h3>
            <div className="info-grid">
              <div className="info-row"><span className="info-label">Type</span><span className="info-val">{vehicle.vehicleType}</span></div>
              <div className="info-row"><span className="info-label">Max Load</span><span className="info-val">{vehicle.maxLoadCapacity}T</span></div>
              <div className="info-row"><span className="info-label">Last Maintenance</span><span className="info-val">{formatDate(vehicle.lastMaintenance)}</span></div>
              <div className="info-row"><span className="info-label">Idle Time</span><span className="info-val">{vehicle.idleTime} min</span></div>
              <div className="info-row"><span className="info-label">Heading</span><span className="info-val">{vehicle.heading?.toFixed(0)}°</span></div>
              <div className="info-row"><span className="info-label">Location</span><span className="info-val">{vehicle.currentLocation?.lat?.toFixed(4)}°, {vehicle.currentLocation?.lng?.toFixed(4)}°</span></div>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 'var(--space-md)' }}>Speed & Fuel Trend</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={trackingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="time" tick={{ fill: 'var(--text-tertiary)', fontSize: 10 }} />
                <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="speed" stroke="#6366f1" strokeWidth={2} dot={false} name="Speed" />
                <Line type="monotone" dataKey="fuel" stroke="#10b981" strokeWidth={2} dot={false} name="Fuel" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card map-card-small">
            <h3 className="card-title" style={{ marginBottom: 'var(--space-md)' }}>Current Location</h3>
            <div className="mini-map-container">
              <MapContainer center={[vehicle.currentLocation?.lat || 20, vehicle.currentLocation?.lng || 78]} zoom={10} className="mini-map" zoomControl={false}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={[vehicle.currentLocation?.lat || 20, vehicle.currentLocation?.lng || 78]} icon={vIcon} />
                {routePath.length > 1 && <Polyline positions={routePath} pathOptions={{ color: '#6366f1', weight: 3 }} />}
              </MapContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'tracking' && (
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 'var(--space-md)' }}>Recent Tracking Points</h3>
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead><tr><th>#</th><th>Latitude</th><th>Longitude</th><th>Speed</th><th>Fuel</th><th>Event</th><th>Time</th></tr></thead>
              <tbody>
                {tracking.slice(0, 50).map((t, i) => (
                  <tr key={t._id || i}>
                    <td>{i + 1}</td>
                    <td>{t.latitude?.toFixed(4)}</td>
                    <td>{t.longitude?.toFixed(4)}</td>
                    <td>{t.speed} km/h</td>
                    <td>{t.fuelLevel?.toFixed(1)}%</td>
                    <td><span className={`badge badge-${t.eventType === 'alert' ? 'offline' : 'active'}`}>{t.eventType}</span></td>
                    <td style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{new Date(t.timestamp).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'cargo' && (
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 'var(--space-md)' }}>Cargo History</h3>
          {cargo.length === 0 ? (
            <div className="empty-state"><span className="empty-state-icon">📦</span><span className="empty-state-text">No cargo assigned</span></div>
          ) : (
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead><tr><th>Cargo ID</th><th>Container</th><th>Category</th><th>Weight</th><th>Status</th></tr></thead>
                <tbody>
                  {cargo.map(c => (
                    <tr key={c._id}>
                      <td><strong>{c.cargoId}</strong></td>
                      <td>{c.containerType}</td>
                      <td>{c.cargoCategory}</td>
                      <td>{c.loadWeight}T / {c.maxCapacity}T</td>
                      <td><span className={`badge ${getStatusColor(c.deliveryStatus)}`}>{c.deliveryStatus}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
