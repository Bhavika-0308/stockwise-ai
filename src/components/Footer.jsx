import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogoIcon } from './Icons';

export default function Footer() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionLink = (sectionId) => {
    if (location.pathname !== '/') {
      navigate('/', { state: { scrollTo: sectionId } });
      return;
    }

    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link
              to="/"
              className="brand-logo"
              onClick={() => handleSectionLink('home')}
            >
              <span className="brand-mark">
                <LogoIcon size={20} />
              </span>
              <span>StockWise AI</span>
            </Link>
            <p className="footer-desc">
              AI-Powered Inventory Forecasting &amp; Smart Reordering System for
              small shop owners, grocery stores, and retail businesses.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Navigation</h3>
            <ul className="footer-links">
              <li>
                <button
                  type="button"
                  className="footer-link"
                  onClick={() => handleSectionLink('home')}
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="footer-link"
                  onClick={() => handleSectionLink('features')}
                >
                  Features
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="footer-link"
                  onClick={() => handleSectionLink('how-it-works')}
                >
                  How It Works
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="footer-link"
                  onClick={() => handleSectionLink('about')}
                >
                  About
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Account</h3>
            <ul className="footer-links">
              <li>
                <Link to="/login" className="footer-link">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/signup" className="footer-link">
                  Get Started
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} StockWise AI. All rights reserved.</span>
          <span>Inventory Forecasting &amp; Smart Reordering</span>
        </div>
      </div>
    </footer>
  );
}
