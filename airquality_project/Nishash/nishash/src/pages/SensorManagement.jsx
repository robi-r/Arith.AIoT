import React, { useEffect, useRef, useState } from 'react';
import './SensorManagement.css';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Chart from 'chart.js/auto';

const SENSORS_DATA = [
  { id: 'SNS-001', position: [23.7940, 90.4153], status: 'online', type: 'Air Quality', location: 'Gulshan 1', lastUpdate: '10 min ago' },
  { id: 'SNS-002', position: [23.7945, 90.4060], status: 'online', type: 'Air Quality', location: 'Banani', lastUpdate: '5 min ago' },
  { id: 'SNS-003', position: [23.7465, 90.3760], status: 'maintenance', type: 'Traffic', location: 'Dhanmondi', lastUpdate: '2 hours ago' },
  { id: 'SNS-004', position: [23.7310, 90.4124], status: 'offline', type: 'Air Quality', location: 'Motijheel', lastUpdate: '1 day ago' },
  { id: 'SNS-005', position: [23.8756, 90.3933], status: 'online', type: 'Weather', location: 'Uttara', lastUpdate: '15 min ago' }
];

const STATUS_COLORS = {
  online: '#4CAF50',
  offline: '#f44336',
  maintenance: '#ff9800'
};

// Components
const FilterSelect = ({ id, label, options, value, onChange }) => (
  <div className="filter-group">
    <label htmlFor={id}>{label}</label>
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map(option => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  </div>
);

const SensorTableRow = ({ sensor, onViewDetails }) => {
  const getActionButton = () => {
    const actions = {
      maintenance: { text: 'Calibrate', className: 'maintenance-btn' },
      offline: { text: 'Repair', className: 'maintenance-btn' },
      default: { text: 'Config', className: 'config-btn' }
    };
    
    const action = actions[sensor.status] || actions.default;
    return <button className={`table-btn ${action.className}`}>{action.text}</button>;
  };

  return (
    <tr className={`status-${sensor.status}`}>
      <td>{sensor.id}</td>
      <td>{sensor.location}</td>
      <td>{sensor.type}</td>
      <td><span className="status-indicator"></span> {sensor.status}</td>
      <td>{sensor.lastUpdate}</td>
      <td className="action-cell">
        <button className="table-btn view-btn" onClick={() => onViewDetails(sensor.id)}>View</button>
        {getActionButton()}
      </td>
    </tr>
  );
};

const StatCard = ({ value, label, status }) => (
  <div className="stat-card">
    <div className={`stat-value ${status ? `status-${status}` : ''}`}>{value}</div>
    <div className="stat-label">{label}</div>
  </div>
);

const SensorManagement = () => {
  // Refs
  const mapRef = useRef(null);
  const chartRef = useRef(null);
  const mapInstance = useRef(null);
  const chartInstance = useRef(null);
  
  // State
  const [selectedSensor, setSelectedSensor] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    type: 'all',
    location: 'all'
  });

  // Handlers
  const showSensorDetails = (sensorId) => {
    setSelectedSensor(sensorId);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedSensor(null);
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({ ...prev, [filterType]: value }));
  };

  // Effects
  useEffect(() => {
    if (!mapRef.current) return;

    // Initialize Map
    const map = L.map(mapRef.current).setView([23.8103, 90.4125], 12);
    mapInstance.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Add sensor markers
    SENSORS_DATA.forEach(sensor => {
      const icon = L.divIcon({
        className: 'custom-marker',
        html: `<div style="background-color: ${STATUS_COLORS[sensor.status]}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.3);"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const marker = L.marker(sensor.position, { icon }).addTo(map);
      marker.bindPopup(`
        <div style="min-width: 200px;">
          <h3 style="margin: 0 0 10px;">${sensor.id}</h3>
          <p style="margin: 5px 0;"><strong>Type:</strong> ${sensor.type}</p>
          <p style="margin: 5px 0;"><strong>Status:</strong> <span style="color: ${STATUS_COLORS[sensor.status]}">${sensor.status}</span></p>
          <button style="background: #568df1; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; margin-top: 10px;">
            View Details
          </button>
        </div>
      `);
      marker.on('click', () => showSensorDetails(sensor.id));
    });

    // Initialize Chart
    if (chartRef.current) {
      chartInstance.current = new Chart(chartRef.current.getContext('2d'), {
        type: 'line',
        data: {
          labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
          datasets: [
            {
              label: 'Online Sensors',
              data: [22, 24, 23, 24],
              borderColor: '#4CAF50',
              backgroundColor: 'rgba(76, 175, 80, 0.1)',
              tension: 0.3,
              fill: true
            },
            {
              label: 'Offline Sensors',
              data: [5, 3, 4, 3],
              borderColor: '#f44336',
              backgroundColor: 'rgba(244, 67, 54, 0.1)',
              tension: 0.3,
              fill: true
            },
            {
              label: 'Maintenance Needed',
              data: [2, 2, 3, 2],
              borderColor: '#ff9800',
              backgroundColor: 'rgba(255, 152, 0, 0.1)',
              tension: 0.3,
              fill: true
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: { y: { beginAtZero: true } }
        }
      });
    }

    return () => {
      mapInstance.current?.remove();
      chartInstance.current?.destroy();
    };
  }, []);

  // Filter options
  const filterOptions = {
    status: [
      { value: 'all', label: 'All Status' },
      { value: 'online', label: 'Online' },
      { value: 'offline', label: 'Offline' },
      { value: 'maintenance', label: 'Maintenance' }
    ],
    type: [
      { value: 'all', label: 'All Types' },
      { value: 'air', label: 'Air Quality' },
      { value: 'traffic', label: 'Traffic' },
      { value: 'weather', label: 'Weather' }
    ],
    location: [
      { value: 'all', label: 'All Locations' },
      { value: 'gulshan', label: 'Gulshan' },
      { value: 'uttara', label: 'Uttara' },
      { value: 'dhanmondi', label: 'Dhanmondi' }
    ]
  };

  return (
    <div className="sensor-management">
      <main className="sensor-container">
        <div className="sensor-header">
          <h1 className="sensor-title">Sensor Management</h1>
        </div>

        <div className="sensor-content">
          <div className="map-container">
            <div className="map-header">
              <h2 className="map-title">Sensor Network Map</h2>
            </div>
            <div id="sensor-map" ref={mapRef} style={{ height: '100%', minHeight: '400px' }} />
          </div>

          <div className="data-panel">
            <div className="data-card">
              <div className="card-header">
                <h2 className="card-title">Sensor Network Overview</h2>
              </div>
              
              <div className="stats-grid">
                <StatCard value="24" label="Online Sensors" status="online" />
                <StatCard value="3" label="Offline Sensors" status="offline" />
                <StatCard value="2" label="Need Maintenance" status="warning" />
                <StatCard value="92%" label="Network Uptime" />
              </div>
              
              <div className="filters">
                <FilterSelect
                  id="status-filter"
                  label="Status"
                  value={filters.status}
                  onChange={(value) => handleFilterChange('status', value)}
                  options={filterOptions.status}
                />
                <FilterSelect
                  id="type-filter"
                  label="Sensor Type"
                  value={filters.type}
                  onChange={(value) => handleFilterChange('type', value)}
                  options={filterOptions.type}
                />
                <FilterSelect
                  id="location-filter"
                  label="Location"
                  value={filters.location}
                  onChange={(value) => handleFilterChange('location', value)}
                  options={filterOptions.location}
                />
              </div>
              
              <div style={{ overflowX: 'auto' }}>
                <table className="sensor-list">
                  <thead>
                    <tr>
                      <th>Sensor ID</th>
                      <th>Location</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Last Update</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SENSORS_DATA.map(sensor => (
                      <SensorTableRow key={sensor.id} sensor={sensor} onViewDetails={showSensorDetails} />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="data-card">
              <div className="card-header">
                <h2 className="card-title">Sensor Health Trends</h2>
                <select id="trend-period">
                  <option value="day">Last 24 Hours</option>
                  <option value="week">Last Week</option>
                  <option value="month">Last Month</option>
                </select>
              </div>
              <div className="chart-container">
                <canvas id="health-chart" ref={chartRef} />
              </div>
            </div>
          </div>
        </div>
      </main>

      {isModalOpen && (
        <div className="modal">
          <div className="modal-content">
            <button className="close-modal" onClick={closeModal}>×</button>
            <h2 className="modal-title">Sensor Details - {selectedSensor}</h2>
            <div className="modal-actions">
              <button className="action-btn secondary-btn">Calibration History</button>
              <button className="action-btn primary-btn">Run Diagnostic</button>
              <button className="action-btn primary-btn">Update Configuration</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SensorManagement;