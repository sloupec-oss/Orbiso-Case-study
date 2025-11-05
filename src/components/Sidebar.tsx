/**
 * Sidebar - Persistent left navigation
 * Podle handoff §1.1
 */

import { NavLink } from 'react-router-dom';

interface NavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  disabled?: boolean;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '🏠', path: '/dashboard' },
  { id: 'modules', label: 'Přehled modulů', icon: '📚', path: '/modules' },
  { id: 'library', label: 'Knihovna', icon: '📖', path: '/library', disabled: true },
  { id: 'settings', label: 'Nastavení', icon: '⚙️', path: '/settings', disabled: true },
];

export function Sidebar() {
  return (
    <nav
      role="navigation"
      aria-label="Primární"
      style={{
        width: '240px',
        height: 'calc(100vh - 56px)',
        position: 'sticky',
        top: 0,
        background: 'var(--color-surface)',
        borderRight: '1px solid var(--color-border)',
        padding: 'var(--space-4)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2)',
        overflowY: 'auto',
      }}
    >
      <ol
        role="list"
        style={{
          listStyle: 'none',
          margin: 0,
          padding: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-1)',
        }}
      >
        {navItems.map((item) => (
          <li key={item.id}>
            {item.disabled ? (
              <div
                aria-disabled="true"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-2)',
                  padding: 'var(--space-2) var(--space-3)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 500,
                  color: 'var(--color-text-muted)',
                  cursor: 'not-allowed',
                  opacity: 0.5,
                }}
                title="Brzy"
              >
                <span role="img" aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
                <span
                  style={{
                    marginLeft: 'auto',
                    fontSize: 'var(--text-xs)',
                    background: 'var(--color-border)',
                    padding: '2px 6px',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  Brzy
                </span>
              </div>
            ) : (
              <NavLink
                to={item.path}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-2)',
                  padding: 'var(--space-2) var(--space-3)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 500,
                  color: isActive ? 'var(--color-primary)' : 'var(--color-text)',
                  background: isActive ? 'var(--color-primary-light, #f0f9ff)' : 'transparent',
                  textDecoration: 'none',
                  transition: 'all var(--transition-fast)',
                  cursor: 'pointer',
                })}
              >
                <span role="img" aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </NavLink>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
