/**
 * Header - Top navigation bar
 * Podle handoff §1.2
 */

import { Link } from 'react-router-dom';
import { useStore } from '../store/useStore';

export function Header() {
  const user = useStore((state) => state.entities.users['u-eliska']);

  return (
    <header
      role="banner"
      style={{
        position: 'sticky',
        top: 0,
        width: '100%',
        height: '56px',
        background: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-border)',
        padding: '0 var(--space-6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 100,
      }}
    >
      {/* Logo/Brand */}
      <Link
        to="/dashboard"
        style={{
          fontSize: 'var(--text-xl)',
          fontWeight: 700,
          color: 'var(--color-primary)',
          textDecoration: 'none',
        }}
      >
        Orbiso
      </Link>

      {/* User info */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)',
        }}
      >
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: 'var(--color-primary)',
            color: 'var(--color-text-inverse)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 600,
            fontSize: 'var(--text-sm)',
          }}
          aria-hidden="true"
        >
          {user?.name?.[0] || 'E'}
        </div>
        <span
          style={{
            fontSize: 'var(--text-sm)',
            fontWeight: 500,
            color: 'var(--color-text)',
          }}
        >
          {user?.name || 'Eliška'}
        </span>
      </div>
    </header>
  );
}
