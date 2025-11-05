/**
 * Settings Placeholder - Zatím nedostupné
 */

export function SettingsPlaceholder() {
  return (
    <div
      style={{
        padding: 'var(--space-6)',
        maxWidth: '800px',
        margin: '0 auto',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          fontSize: '4rem',
          marginBottom: 'var(--space-4)',
        }}
      >
        ⚙️
      </div>
      <h1
        style={{
          fontSize: 'var(--text-2xl)',
          fontWeight: 700,
          marginBottom: 'var(--space-2)',
        }}
      >
        Nastavení
      </h1>
      <p
        style={{
          fontSize: 'var(--text-base)',
          color: 'var(--color-text-muted)',
        }}
      >
        Tato sekce je ve vývoji a bude brzy dostupná.
      </p>
    </div>
  );
}
