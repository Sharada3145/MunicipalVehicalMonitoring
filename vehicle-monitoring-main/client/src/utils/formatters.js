export const formatDistance = (km) => {
  if (km >= 1000) return `${(km / 1000).toFixed(1)}K km`;
  return `${Math.round(km)} km`;
};

export const formatSpeed = (speed) => `${Math.round(speed)} km/h`;

export const formatFuel = (level) => `${Math.round(level)}%`;

export const formatWeight = (tons) => `${tons.toFixed(1)}T`;

export const formatDuration = (minutes) => {
  if (minutes < 60) return `${minutes}m`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hrs}h ${mins}m`;
};

export const formatDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
};

export const formatDateTime = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
  });
};

export const formatTimeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
};

export const getStatusColor = (status) => {
  const map = {
    active: 'badge-active', idle: 'badge-idle',
    maintenance: 'badge-maintenance', offline: 'badge-offline',
    pending: 'badge-pending', 'in-transit': 'badge-in-transit',
    delivered: 'badge-delivered', delayed: 'badge-delayed',
    completed: 'badge-delivered', planned: 'badge-pending',
    returned: 'badge-offline'
  };
  return map[status] || 'badge-pending';
};

export const getVehicleIcon = (type) => {
  const map = { truck: '🚛', van: '🚐', trailer: '🚚', tanker: '⛽', flatbed: '🛻' };
  return map[type] || '🚗';
};

export const getSeverityIcon = (severity) => {
  const map = { critical: '🔴', high: '🟠', medium: '🟡', low: '🔵' };
  return map[severity] || '⚪';
};
