import { useState } from 'react';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import AlertsNotifications from './pages/AlertsNotifications';
import Community from './pages/Community';
import SensorManagement from './pages/SensorManagement';
import Settings from './pages/Settings';
import Dashboard from './pages/Dashboard'; // this will hold the Django iframe

// Styles
import './App.css';

// Constants
const DEFAULT_PAGE = 'home';

function App() {
  const [currentPage, setCurrentPage] = useState(DEFAULT_PAGE);

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />; // Django page iframe
      case 'home':
        return <Home />;
      case 'alerts':
        return <AlertsNotifications />;
      case 'community':
        return <Community />;
      case 'sensor':
        return <SensorManagement />;
      case 'settings':
        return <Settings />;
      case 'game':
        return (
          <div className="page-placeholder">
            <h2>Game Page - Coming Soon</h2>
          </div>
        );
      default:
        return <Home />;
    }
  };

  return (
    <div className="App">
      <Navbar currentPage={currentPage} onPageChange={setCurrentPage} />

      <main style={{ minHeight: 'calc(100vh - 120px)' }}>
        {renderPage()}
      </main>

      <Footer />
    </div>
  );
}

export default App;
