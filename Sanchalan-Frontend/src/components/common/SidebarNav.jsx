import React from 'react';

/**
 * SidebarNav Component
 * Tactical navigation rail matching the control room design.
 */
export default function SidebarNav({ activeTab = 'parameters', onSelectTab, className = '' }) {
  const tabs = [
    { id: 'parameters', label: 'Parameters', icon: 'tune' },
    { id: 'infrastructure', label: 'Infrastructure', icon: 'domain' },
    { id: 'resource', label: 'Resource Flow', icon: 'swap_calls' },
    { id: 'risk', label: 'Risk Zones', icon: 'warning' },
    { id: 'optimization', label: 'Optimization', icon: 'analytics' },
  ];

  return (
    <aside className={`w-16 bg-surface border-r border-border-hairline flex flex-col items-center py-6 z-40 flex-shrink-0 select-none ${className}`}>
      <nav className="flex flex-col gap-6">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab && onSelectTab(tab.id)}
              className={`p-2 transition-colors relative group ${
                isActive ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
              }`}
              title={tab.label}
            >
              <span className="material-symbols-outlined text-[24px]">
                {tab.icon}
              </span>
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary -ml-3" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-6">
        <button
          className="p-2 text-on-surface-variant hover:text-primary transition-colors"
          title="Help & Operations Manual"
        >
          <span className="material-symbols-outlined text-[24px]">help_outline</span>
        </button>
        <button
          className="p-2 text-on-surface-variant hover:text-primary transition-colors"
          title="System Architecture"
        >
          <span className="material-symbols-outlined text-[24px]">description</span>
        </button>
      </div>
    </aside>
  );
}
