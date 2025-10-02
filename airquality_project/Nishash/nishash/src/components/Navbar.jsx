// Navbar.jsx
import React from 'react';
import './Navbar.css';

const Navbar = ({ currentPage, onPageChange }) => {
    // Constants
    const NAV_ITEMS = [
        { name: "Dashboard", key: "dashboard" },
        { name: "Home", key: "home" },
        { name: "Alerts", key: "alerts" },
        { name: "Game", key: "game" },
        { name: "Community", key: "community" },
        { name: "SensorDashboard", key: "sensor" },
        { name: "Settings", key: "settings" }
    ];

    // NavItem component for individual navigation items
    const NavItem = ({ item }) => (
        <li 
            className={currentPage === item.key ? 'active' : ''}
            onClick={() => onPageChange(item.key)}
        >
            {item.name}
        </li>
    );
    return (
        <nav className="navbar">
            <div className="logo">Arith.AIoT</div>
            <ul className="nav-links">
                {NAV_ITEMS.map((item) => (
                    <NavItem key={item.key} item={item} />
                ))}
            </ul>
            <div className="auth-buttons">
                <button className="login">Login</button>
                <button className="register">Registration</button>
            </div>
        </nav>
    );
};

export default Navbar;