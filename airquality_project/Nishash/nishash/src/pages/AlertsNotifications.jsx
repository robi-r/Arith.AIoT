import React, { useEffect, useRef, useState } from 'react';
import './AlertsNotifications.css';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const AlertsNotifications = () => {
    const [unreadCount, setUnreadCount] = useState(12);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedAlert, setSelectedAlert] = useState(null);
    const mapRef = useRef(null);
    const mapInstance = useRef(null);

    // Constants
    const alerts = [
        {
            id: 1,
            position: [23.7310, 90.4124],
            type: 'air-quality',
            severity: 'veryUnhealthy',
            title: 'Very Unhealthy Air Quality',
            aqi: 256,
            pollutant: 'PM2.5',
            location: 'Motijheel, Dhaka',
            time: '1:30 PM',
            message: 'PM2.5 levels exceeding 210 μg/m³ detected. Avoid outdoor activities.',
            meta: ['AQI: 256', 'Primary: PM2.5'],
            unread: true
        },
        {
            id: 2,
            position: [23.7778, 90.4053],
            type: 'air-quality',
            severity: 'unhealthy',
            title: 'High PM2.5 Levels',
            aqi: 155,
            pollutant: 'PM2.5',
            location: 'Mohakhali, Dhaka',
            time: '2:45 PM',
            message: 'PM2.5 concentration reached 155 μg/m³. Sensitive groups should reduce outdoor exertion.',
            meta: ['AQI: 155', 'Primary: PM2.5'],
            unread: true
        },
        {
            id: 3,
            position: [23.7940, 90.4153],
            type: 'system',
            severity: 'system',
            title: 'Sensor Maintenance Due',
            aqi: null,
            pollutant: null,
            location: 'Gulshan, Dhaka',
            time: '12:15 PM',
            message: 'Sensor #GUL-02 requires calibration. Estimated downtime: 2 hours.',
            meta: ['Sensor: GUL-02', 'Status: Needs calibration'],
            unread: false
        },
        {
            id: 4,
            position: [23.7586, 90.3985],
            type: 'vehicle-cluster',
            severity: 'hazardous',
            title: 'Hazardous Vehicle Cluster',
            aqi: null,
            pollutant: 'NO2',
            location: 'Farmgate, Dhaka',
            time: '11:45 AM',
            message: '15+ heavy vehicles detected with high emission levels. NO2 concentration critical.',
            meta: ['NO2: 185 μg/m³', 'Vehicles: 15+'],
            unread: true
        },
        {
            id: 5,
            position: [23.7465, 90.3760],
            type: 'health',
            severity: 'sensitive',
            title: 'Sensitive Groups Advisory',
            aqi: 120,
            pollutant: 'O3',
            location: 'Dhanmondi, Dhaka',
            time: '10:20 AM',
            message: 'Ozone levels elevated. People with respiratory conditions should take precautions.',
            meta: ['O3: 85 μg/m³', 'Impact: Respiratory'],
            unread: false
        }
    ];

    const severityColors = {
        hazardous: '#8c1c1c',
        veryUnhealthy: '#d7191c',
        unhealthy: '#fdae61',
        sensitive: '#ffffbf',
        moderate: '#abd9e9',
        system: '#568df1'
    };

    const severityOptions = [
        { value: 'all', label: 'All Severity' },
        { value: 'hazardous', label: 'Hazardous' },
        { value: 'very-unhealthy', label: 'Very Unhealthy' },
        { value: 'unhealthy', label: 'Unhealthy' },
        { value: 'sensitive', label: 'Sensitive Groups' },
        { value: 'moderate', label: 'Moderate' }
    ];

    const typeOptions = [
        { value: 'all', label: 'All Types' },
        { value: 'air-quality', label: 'Air Quality' },
        { value: 'vehicle-cluster', label: 'Vehicle Cluster' },
        { value: 'system', label: 'System Alert' },
        { value: 'health', label: 'Health Advisory' }
    ];

    const timeOptions = [
        { value: 'all', label: 'All Time' },
        { value: 'today', label: 'Today' },
        { value: 'week', label: 'This Week' },
        { value: 'month', label: 'This Month' }
    ];

    const locationOptions = [
        { value: 'all', label: 'All Locations' },
        { value: 'gulshan', label: 'Gulshan' },
        { value: 'banani', label: 'Banani' },
        { value: 'uttara', label: 'Uttara' },
        { value: 'farmgate', label: 'Farmgate' },
        { value: 'dhanmondi', label: 'Dhanmondi' }
    ];

    // Effects
    useEffect(() => {
        initMap();
        
        return () => {
            if (mapInstance.current) {
                mapInstance.current.remove();
                mapInstance.current = null;
            }
        };
    }, []);

    // Map Functions
    const initMap = () => {
        if (!mapRef.current) return;

        if (mapInstance.current) {
            mapInstance.current.remove();
        }

        const dhaka = [23.8103, 90.4125];
        const map = L.map(mapRef.current, {
            zoomControl: true,
            dragging: true,
            scrollWheelZoom: true
        }).setView(dhaka, 12);
        
        mapInstance.current = map;

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 18,
        }).addTo(map);

        setTimeout(() => {
            map.invalidateSize();
        }, 100);

        addAlertMarkers(map);
    };

    const addAlertMarkers = (map) => {
        alerts.forEach(alert => {
            const icon = L.divIcon({
                className: 'custom-marker',
                html: `<div style="background-color: ${severityColors[alert.severity]}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.3);"></div>`,
                iconSize: [24, 24],
                iconAnchor: [12, 12]
            });
            
            const marker = L.marker(alert.position, { icon }).addTo(map);
            
            marker.bindPopup(`
                <div style="min-width: 200px;">
                    <h3 style="margin: 0 0 10px; color: ${severityColors[alert.severity]}">${alert.title}</h3>
                    <p style="margin: 5px 0;">${alert.aqi ? `AQI: ${alert.aqi}` : 'Non-AQI Alert'}</p>
                    ${alert.pollutant ? `<p style="margin: 5px 0;">Primary: ${alert.pollutant}</p>` : ''}
                    <button onclick="window.dispatchEvent(new CustomEvent('showAlert', { detail: ${alert.id} }))" 
                            style="background: #568df1; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; margin-top: 10px;">
                        View Details
                    </button>
                </div>
            `);

            marker.on('click', () => {
                showAlertDetails(alert.id);
            });
        });

        const handleShowAlert = (event) => {
            showAlertDetails(event.detail);
        };

        window.addEventListener('showAlert', handleShowAlert);

        return () => {
            window.removeEventListener('showAlert', handleShowAlert);
        };
    };

    // Alert Functions
    const showAlertDetails = (alertId) => {
        const alert = alerts.find(a => a.id === alertId);
        setSelectedAlert(alert);
        setIsModalOpen(true);

        if (alert && alert.unread) {
            alert.unread = false;
            setUnreadCount(prev => prev - 1);
        }
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedAlert(null);
    };

    const markAllAsRead = () => {
        alerts.forEach(alert => {
            alert.unread = false;
        });
        setUnreadCount(0);
    };

    // Helper Functions
    const getSeverityBadgeClass = (severity) => {
        const badgeClasses = {
            hazardous: 'badge-hazardous',
            veryUnhealthy: 'badge-very-unhealthy',
            unhealthy: 'badge-unhealthy',
            system: 'badge-system'
        };
        return badgeClasses[severity] || 'badge-very-unhealthy';
    };

    const getSeverityLabel = (severity) => {
        const severityLabels = {
            hazardous: 'HAZARDOUS',
            veryUnhealthy: 'VERY UNHEALTHY',
            unhealthy: 'UNHEALTHY',
            sensitive: 'SENSITIVE',
            system: 'SYSTEM'
        };
        return severityLabels[severity] || severity.toUpperCase();
    };

    // Components
    const FilterGroup = ({ label, id, options }) => (
        <div className="filter-group">
            <label htmlFor={id}>{label}</label>
            <select id={id}>
                {options.map(option => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </div>
    );

    const AlertItem = ({ alert }) => (
        <div 
            className={`alert-item ${alert.unread ? 'unread' : ''}`}
            onClick={() => showAlertDetails(alert.id)}
        >
            <div className={`alert-icon ${alert.severity}`}>⚠️</div>
            <div className="alert-content">
                <div className="alert-title">
                    {alert.title}
                    <span className={`alert-badge ${getSeverityBadgeClass(alert.severity)}`}>
                        {getSeverityLabel(alert.severity)}
                    </span>
                </div>
                <div className="alert-location">{alert.location} • {alert.time}</div>
                <div className="alert-message">{alert.message}</div>
                <div className="alert-meta">
                    {alert.meta.map((meta, index) => (
                        <span key={index}>{meta}</span>
                    ))}
                </div>
                <div className="alert-actions">
                    <button className="alert-action-btn">View Details</button>
                    <button className="alert-action-btn">Dismiss</button>
                </div>
            </div>
        </div>
    );

    const AlertDetailModal = () => (
        <div className="modal" id="alert-modal">
            <div className="modal-content">
                <button className="close-modal" onClick={closeModal}>×</button>
                <h2 className="modal-title">{selectedAlert.title}</h2>
                <p className="modal-subtitle">{selectedAlert.location} • Today at {selectedAlert.time}</p>
                
                <div className="alert-detail">
                    <div className="detail-item">
                        <div className="detail-label">Severity:</div>
                        <div className="detail-value">
                            <span className={`alert-badge ${getSeverityBadgeClass(selectedAlert.severity)}`}>
                                {getSeverityLabel(selectedAlert.severity)}
                            </span>
                        </div>
                    </div>
                    <div className="detail-item">
                        <div className="detail-label">AQI Index:</div>
                        <div className="detail-value">{selectedAlert.aqi || 'N/A'}</div>
                    </div>
                    <div className="detail-item">
                        <div className="detail-label">Primary Pollutant:</div>
                        <div className="detail-value">{selectedAlert.pollutant || 'N/A'}</div>
                    </div>
                </div>
                
                <div className="health-recommendations">
                    <div className="recommendation-title">Health Recommendations:</div>
                    <ul>
                        <li>Avoid all outdoor physical activities</li>
                        <li>Keep windows and doors closed</li>
                        <li>Use air purifiers if available</li>
                        <li>People with heart or lung disease, older adults, and children should remain indoors</li>
                        <li>Consider wearing N95 masks if going outside is necessary</li>
                    </ul>
                </div>
                
                <div className="modal-actions">
                    <button className="action-btn secondary-btn">Mark as Read</button>
                    <button className="action-btn primary-btn">View on Map</button>
                    <button className="action-btn primary-btn">Share Alert</button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="alerts-notifications">
            <main className="alerts-container">
                <div className="alerts-header">
                    <h1 className="alerts-title">Alerts & Notifications</h1>
                    <div className="header-actions">
                        <button className="action-btn secondary-btn">
                            <span>⚙️</span> Notification Settings
                        </button>
                        <button className="action-btn primary-btn" onClick={markAllAsRead}>
                            <span>📨</span> Mark All as Read
                        </button>
                    </div>
                </div>

                <div className="alerts-content">
                    <div className="map-container">
                        <div className="map-header">
                            <h2 className="map-title">Air Quality Alert Map</h2>
                        </div>
                        <div 
                            id="alerts-map" 
                            ref={mapRef} 
                            style={{ height: '100%', minHeight: '400px', width: '100%' }}
                        />
                    </div>

                    <div className="alerts-panel">
                        <div className="filters-card">
                            <div className="filters-header">
                                <h2 className="filters-title">Filter Alerts</h2>
                                <button className="action-btn secondary-btn" style={{padding: '0.3rem 0.6rem', fontSize: '0.9rem'}}>
                                    Reset
                                </button>
                            </div>
                            <div className="filter-options">
                                <FilterGroup label="Severity" id="severity" options={severityOptions} />
                                <FilterGroup label="Alert Type" id="type" options={typeOptions} />
                                <FilterGroup label="Time Period" id="time" options={timeOptions} />
                                <FilterGroup label="Location" id="location" options={locationOptions} />
                            </div>
                        </div>
                        
                        <div className="alerts-list">
                            <div className="alerts-list-header">
                                <h2 className="alerts-list-title">Recent Alerts</h2>
                                <div className="alerts-count">{unreadCount} Unread</div>
                            </div>
                            <div className="alerts-container-scroll">
                                {alerts.map(alert => (
                                    <AlertItem key={alert.id} alert={alert} />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Alert Detail Modal */}
            {isModalOpen && selectedAlert && <AlertDetailModal />}
        </div>
    );
};

export default AlertsNotifications;