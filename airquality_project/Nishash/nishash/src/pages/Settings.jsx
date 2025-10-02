import React, { useState } from 'react';
import './Settings.css';

// Constants
const TEAM_MEMBERS = [
  {
    name: "Md Baker Hossen",
    role: "Team Leader & IoT Developer",
    email: "mdbaker243@gmail.com",
    avatar: "/assets/images/team/baker.jpg"
  },
  {
    name: "Ananya Rayhan",
    role: "UI/UX Designer",
    email: "ananna017122@gmail.com",
    avatar: "/assets/images/team/ananya.jpg"
  },
  {
    name: "Robi Roy",
    role: "Data Scientist",
    email: "robiroy585@gmail.com",
    avatar: "/assets/images/team/robi.jpg"
  },
  {
    name: "Muhammad Raziur Alam",
    role: "AI Developer",
    email: "muhammad.razi.x11@gmail.com",
    avatar: "/assets/images/team/raziur.jpg"
  },
  {
    name: "Sanzida Tazin Arafa",
    role: "Web & App Developer",
    email: "sanzidatazinarafa@gmail.com",
    avatar: "/assets/images/team/sanzida.jpg"
  }
];

const SETTINGS_NAV_ITEMS = [
  { id: 'profile', icon: '👤', label: 'Profile Settings' },
  { id: 'notifications', icon: '🔔', label: 'Notifications' },
  { id: 'privacy', icon: '🔒', label: 'Privacy & Security' },
  { id: 'preferences', icon: '⚙️', label: 'Preferences' },
  { id: 'account', icon: '📋', label: 'Account Management' },
  { id: 'system', icon: '🖥️', label: 'System Settings' },
  { id: 'users', icon: '👥', label: 'User Management' },
  { id: 'api', icon: '🔌', label: 'API Settings' }
];

const NOTIFICATION_TYPES = {
  email: 'Email Notifications',
  push: 'Push Notifications',
  airQuality: 'Air Quality Alerts',
  vehicleReports: 'Vehicle Cluster Reports',
  systemHealth: 'System Health Reports',
  communityUpdates: 'Community Updates'
};

const FREQUENCY_OPTIONS = [
  { value: 'immediate', label: 'Immediately' },
  { value: 'hourly', label: 'Hourly Digest' },
  { value: 'daily', label: 'Daily Digest' },
  { value: 'weekly', label: 'Weekly Summary' }
];

const LOCATION_OPTIONS = [
  { value: 'gulshan', label: 'Gulshan' },
  { value: 'banani', label: 'Banani' },
  { value: 'dhanmondi', label: 'Dhanmondi' },
  { value: 'uttara', label: 'Uttara' },
  { value: 'motijheel', label: 'Motijheel' }
];

const USER_TYPE_OPTIONS = [
  { value: 'citizen', label: 'Citizen' },
  { value: 'researcher', label: 'Researcher' },
  { value: 'authority', label: 'Government Authority' },
  { value: 'admin', label: 'Administrator' }
];

// Components
const SettingsNavItem = ({ item, activeSection, onNavClick }) => (
  <li className="nav-item">
    <a 
      href={`#${item.id}`} 
      className={`nav-link ${activeSection === item.id ? 'active' : ''}`}
      onClick={(e) => onNavClick(item.id, e)}
    >
      <i>{item.icon}</i> {item.label}
    </a>
  </li>
);

const FormGroup = ({ label, children, type = 'input' }) => (
  <div className={`form-group ${type}`}>
    <label>{label}</label>
    {children}
  </div>
);

const ToggleSwitch = ({ checked, onChange, label }) => (
  <div className="checkbox-group">
    <label className="toggle-switch">
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span className="slider"></span>
    </label>
    <span>{label}</span>
  </div>
);

const CardHeader = ({ title, actions }) => (
  <div className="card-header">
    <h2 className="card-title">{title}</h2>
    {actions && <div className="card-actions">{actions}</div>}
  </div>
);

const Settings = () => {
  const [activeSection, setActiveSection] = useState('profile');
  const [formData, setFormData] = useState({
    firstName: 'John',
    lastName: 'Smith',
    email: 'john.smith@example.com',
    phone: '+880 1234 567890',
    location: 'banani',
    userType: 'authority',
    bio: 'Environmental researcher focused on air quality in urban areas.',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    airQuality: true,
    vehicleReports: false,
    systemHealth: true,
    communityUpdates: false,
    frequency: 'daily'
  });

  // Handlers
  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleNotificationToggle = (type) => {
    setNotifications(prev => ({ ...prev, [type]: !prev[type] }));
  };

  const handleFrequencyChange = (e) => {
    setNotifications(prev => ({ ...prev, frequency: e.target.value }));
  };

  const handleNavClick = (section, e) => {
    e.preventDefault();
    setActiveSection(section);
    const element = document.getElementById(section);
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSaveProfile = () => console.log('Saving profile:', formData);
  const handleSaveNotifications = () => console.log('Saving notifications:', notifications);
  const handleUpdatePassword = () => console.log('Updating password');
  const handleDeleteAccount = () => window.confirm('Are you sure?') && console.log('Deleting account');

  // Action buttons
  const profileActions = (
    <>
      <button className="btn btn-secondary">Cancel</button>
      <button className="btn btn-primary" onClick={handleSaveProfile}>Save Changes</button>
    </>
  );

  const notificationActions = (
    <button className="btn btn-primary" onClick={handleSaveNotifications}>Save Preferences</button>
  );

  return (
    <div className="settings-page">
      <main className="settings-container">
        
        {/* Sidebar */}
        <aside className="settings-sidebar">
          <div className="sidebar-card user-profile">
            <div className="profile-avatar">Rz</div>
            <h3 className="user-name">Muhammad Razi</h3>
            <div className="user-role">Administrator</div>
            <p>Last login: Today at 14:32</p>
          </div>
          
          <div className="sidebar-card">
            <ul className="nav-menu">
              {SETTINGS_NAV_ITEMS.map(item => (
                <SettingsNavItem 
                  key={item.id} 
                  item={item} 
                  activeSection={activeSection}
                  onNavClick={handleNavClick}
                />
              ))}
            </ul>
          </div>
        </aside>
        
        {/* Main Content */}
        <section className="settings-content">
          <div className="settings-header">
            <h1 className="settings-title">Settings</h1>
            <p className="settings-description">Manage your account preferences and system configuration</p>
          </div>
          
          {/* Profile Settings */}
          <div className="settings-card" id="profile">
            <CardHeader title="Profile Settings" actions={profileActions} />
            
            <div className="form-grid">
              <FormGroup label="First Name">
                <input type="text" id="firstName" value={formData.firstName} onChange={handleInputChange} />
              </FormGroup>
              
              <FormGroup label="Last Name">
                <input type="text" id="lastName" value={formData.lastName} onChange={handleInputChange} />
              </FormGroup>
              
              <FormGroup label="Email Address">
                <input type="email" id="email" value={formData.email} onChange={handleInputChange} />
              </FormGroup>
              
              <FormGroup label="Phone Number">
                <input type="tel" id="phone" value={formData.phone} onChange={handleInputChange} />
              </FormGroup>
              
              <FormGroup label="Location" type="select">
                <select id="location" value={formData.location} onChange={handleInputChange}>
                  {LOCATION_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </FormGroup>
              
              <FormGroup label="User Type" type="select">
                <select id="userType" value={formData.userType} onChange={handleInputChange}>
                  {USER_TYPE_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </FormGroup>
              
              <FormGroup label="Bio" type="textarea">
                <textarea id="bio" rows="4" value={formData.bio} onChange={handleInputChange} />
              </FormGroup>
            </div>
          </div>
          
          {/* Notification Settings */}
          <div className="settings-card" id="notifications">
            <CardHeader title="Notification Preferences" actions={notificationActions} />
            
            <div className="form-grid">
              {Object.entries(NOTIFICATION_TYPES).map(([key, label]) => (
                <ToggleSwitch
                  key={key}
                  checked={notifications[key]}
                  onChange={() => handleNotificationToggle(key)}
                  label={label}
                />
              ))}
              
              <FormGroup label="Alert Frequency" type="select">
                <select value={notifications.frequency} onChange={handleFrequencyChange}>
                  {FREQUENCY_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </FormGroup>
            </div>
          </div>
          
          {/* Account Management */}
          <div className="settings-card" id="account">
            <CardHeader title="Account Management" />
            
            <div className="form-grid">
              <FormGroup label="Current Password">
                <input type="password" id="currentPassword" value={formData.currentPassword} onChange={handleInputChange} />
              </FormGroup>
              
              <FormGroup label="New Password">
                <input type="password" id="newPassword" value={formData.newPassword} onChange={handleInputChange} />
              </FormGroup>
              
              <FormGroup label="Confirm New Password">
                <input type="password" id="confirmPassword" value={formData.confirmPassword} onChange={handleInputChange} />
              </FormGroup>
            </div>
            
            <div className="card-actions" style={{justifyContent: 'flex-start', marginTop: '1rem'}}>
              <button className="btn btn-primary" onClick={handleUpdatePassword}>Update Password</button>
            </div>
            
            <hr style={{margin: '1.5rem 0', border: 'none', borderTop: '1px solid #eee'}} />
            
            <h3 style={{marginBottom: '1rem'}}>Danger Zone</h3>
            <p style={{marginBottom: '1rem', color: 'var(--gray-text)'}}>
              Once you delete your account, there is no going back. Please be certain.
            </p>
            
            <div className="card-actions" style={{justifyContent: 'flex-start'}}>
              <button className="btn btn-danger" onClick={handleDeleteAccount}>Delete My Account</button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Settings;