import React, { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';

export default function TopNavBar({ isLiveMode = false, onTogglePause, isPaused = false }) {
  const location = useLocation();
  const [time, setTime] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-GB', { hour12: false }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const isPublicLanding = location.pathname === '/';

  const operationalNavLinks = [
    { name: 'SIMULATIONS', path: '/dashboard' },
    { name: 'REPORTS', path: '/report' },
    { name: 'LIVE MONITORING', path: '/live' },
  ];

  return (
    <header className="w-full top-0 sticky bg-background border-b border-border-hairline z-50 shrink-0">
      <div className="flex justify-between items-center px-gutter md:px-container-padding h-16 max-w-full mx-auto">
        {/* Brand & Status Indicator */}
        <div className="flex items-center gap-4 md:gap-6">
          <Link to="/" className="flex items-center gap-2 group">
            <span className="material-symbols-outlined text-primary text-[24px]">terminal</span>
            <span className="font-headline-md text-headline-md font-bold text-primary tracking-tight group-hover:text-on-surface-variant transition-colors">
              Sanchalan
            </span>
          </Link>

          {isLiveMode ? (
            <div className="flex items-center gap-2 border border-border-hairline px-3 py-1 bg-surface">
              <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-status-caution' : 'bg-status-safe'}`}></span>
              <span className={`font-label-caps text-label-caps ${isPaused ? 'text-status-caution' : 'text-status-safe'} tracking-widest`}>
                {isPaused ? 'PAUSED' : 'LIVE'}
              </span>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2 border border-border-hairline px-2.5 py-0.5 bg-surface">
              <span className="w-1.5 h-1.5 rounded-full bg-status-safe"></span>
              <span className="font-label-caps text-[10px] text-on-surface-variant tracking-widest uppercase">
                {isPublicLanding ? 'SYS_OPERATIONAL' : 'SYS_NOMINAL'}
              </span>
            </div>
          )}

          {isLiveMode && (
            <div className="font-data-mono text-data-mono text-on-surface-variant ml-2 hidden sm:block">
              {time}
            </div>
          )}
        </div>

        {/* Center Route Links - Only displayed on operational dashboard/report/live screens */}
        {!isPublicLanding && (
          <nav className="hidden md:flex items-center gap-8">
            {operationalNavLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `font-label-caps text-label-caps tracking-wider transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? 'text-primary font-bold border-b-2 border-primary pb-1'
                      : 'text-on-surface-variant hover:text-primary'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </nav>
        )}

        {/* Right Tools & Profile */}
        <div className="flex items-center gap-3">
          {/* Event Selector Badge on operational pages */}
          {!isPublicLanding && (
            <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 border border-border-hairline bg-surface text-on-surface-variant font-data-mono text-xs">
              <span className="text-outline-variant">EVENT:</span>
              <span className="text-primary font-medium">ANUGOONJ</span>
            </div>
          )}

          {/* Pause / Resume button for live feed */}
          {isLiveMode && onTogglePause && (
            <button
              onClick={onTogglePause}
              className="bg-surface-container-low border border-border-hairline text-on-surface-variant px-3 py-1.5 font-label-caps text-label-caps hover:bg-surface-container-high hover:text-primary transition-colors active:opacity-80 flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">
                {isPaused ? 'play_arrow' : 'pause'}
              </span>
              <span>{isPaused ? 'RESUME FEED' : 'PAUSE FEED'}</span>
            </button>
          )}

          {/* Public Landing vs Authenticated Operations Controls */}
          {isPublicLanding ? (
            <Link
              to="/login"
              className="bg-transparent text-on-surface-variant font-label-caps text-label-caps px-4 py-2 border border-border-hairline hover:border-primary hover:text-primary transition-colors uppercase tracking-wider flex items-center gap-2"
            >
              <span>Access Platform</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/"
                title="Sign Out / Landing"
                className="hidden sm:flex items-center gap-1 text-on-surface-variant hover:text-primary text-xs font-data-mono px-2 py-1 border border-border-hairline hover:border-outline-variant transition-colors"
              >
                <span className="material-symbols-outlined text-[14px]">logout</span>
                <span>EXIT</span>
              </Link>
              <Link
                to="/login"
                title="Operator Profile"
                className="w-8 h-8 rounded-full bg-surface-variant border border-border-hairline overflow-hidden flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-outline-variant transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">person</span>
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle for operational pages */}
          {!isPublicLanding && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-primary p-1"
            >
              <span className="material-symbols-outlined text-[24px]">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Drawer on operational pages */}
      {!isPublicLanding && mobileMenuOpen && (
        <div className="md:hidden bg-surface border-b border-border-hairline px-gutter py-4 flex flex-col gap-3">
          {operationalNavLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `font-label-caps text-label-caps py-2 tracking-wider ${
                  isActive ? 'text-primary font-bold' : 'text-on-surface-variant'
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}
          <div className="pt-2 border-t border-border-hairline flex justify-between items-center">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="text-on-surface-variant font-label-caps text-label-caps uppercase"
            >
              Exit to Landing
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
