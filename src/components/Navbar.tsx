import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { ViewId } from '../types';

interface NavbarProps {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
  onStartPracticing: () => void;
}

const NAV_ITEMS: Array<{ id: ViewId; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'languages', label: 'Languages' },
  { id: 'unlimited', label: 'Unlimited' },
  { id: 'symbols', label: 'Symbols' },
  { id: 'progress', label: 'Records' },
  { id: 'settings', label: 'Settings' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigate,
  onStartPracticing,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: ViewId) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-parchment/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line wordmark */}
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="font-display text-xl font-bold tracking-[0.14em] text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-deep"
          aria-label="CODETYPE Home"
        >
          CODETYPE
        </button>

        {/* Zone 2: Clean single-line nav links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeView === item.id ||
              (item.id === 'languages' &&
                (activeView === 'practice' || activeView === 'lessons'));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-deep ${
                  isActive
                    ? 'font-semibold text-ink'
                    : 'text-ink-muted hover:text-ink'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute inset-x-0 -bottom-0.5 h-px bg-gold-deep"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onStartPracticing();
            }}
            className="hidden sm:inline-flex items-center justify-center rounded-sm bg-ink px-4 py-2 text-xs font-semibold tracking-wide text-paper transition-colors hover:bg-gold-deep whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep"
          >
            Start Practicing
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-sm border border-rule text-ink hover:bg-paper cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          className="md:hidden border-t border-rule bg-paper px-4 py-3"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col divide-y divide-rule/60">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex min-h-[44px] items-center justify-between py-2.5 text-left text-sm cursor-pointer ${
                    isActive ? 'font-semibold text-ink' : 'text-ink-muted'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="text-xs text-gold-deep">Current</span>}
                </button>
              );
            })}
            <div className="pt-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onStartPracticing();
                }}
                className="w-full min-h-[44px] rounded-sm bg-ink px-4 py-2.5 text-sm font-semibold text-paper hover:bg-gold-deep cursor-pointer"
              >
                Start Practicing
              </button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
};
