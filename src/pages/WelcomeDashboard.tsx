/**
 * Welcome Dashboard - Obrazovka B
 * Podle handoff §2
 */

import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { KPICard } from '../components/KPICard';
import { ActivityFeed } from '../components/ActivityFeed';
import { ShortcutCard } from '../components/ShortcutCard';
import { kpiBindings, activity } from '../data/seed';

export function WelcomeDashboard() {
  const navigate = useNavigate();
  const user = useStore((state) => state.entities.users['u-eliska']);
  const computeKPIs = useStore((state) => state.computeKPIs);

  // Compute KPIs from bindings
  const kpiCards = computeKPIs(kpiBindings);

  // Recent activity
  const recentActivity = activity.slice(0, 5);

  const handleKPIClick = (cardKey: string) => {
    // Find binding and navigate to module + task
    const binding = kpiBindings.find((b) => b.cardKey === cardKey);
    if (binding && binding.taskId) {
      // Deep-link to specific task
      navigate(`/modules/${binding.moduleId}?task=${binding.taskId}`);
    } else if (binding) {
      // Just navigate to module
      navigate(`/modules/${binding.moduleId}`);
    }
  };

  return (
    <div style={{ padding: 'var(--space-6)', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <header style={{ marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, margin: 0, marginBottom: 'var(--space-1)' }}>
          Vítej zpět, {user?.name || 'Eliško'}! 👋
        </h1>
        <p style={{ fontSize: 'var(--text-base)', color: 'var(--color-text-muted)', margin: 0 }}>
          Tady je přehled tvého pokroku
        </p>
      </header>

      {/* Main grid layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 'var(--space-6)',
          marginBottom: 'var(--space-6)',
        }}
      >
        {/* Left column - KPI Cards */}
        <div style={{ gridColumn: 'span 2' }}>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
            Klíčové ukazatele
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: 'var(--space-3)',
            }}
          >
            {kpiCards.map((card) => (
              <KPICard
                key={card.key}
                data={card}
                onClick={() => handleKPIClick(card.key)}
              />
            ))}
          </div>
        </div>

        {/* Right column - Activity */}
        <div>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
            Poslední aktivita
          </h2>
          <div
            style={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-4)',
            }}
          >
            <ActivityFeed events={recentActivity} limit={5} />
          </div>
        </div>
      </div>

      {/* Shortcuts */}
      <section>
        <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
          Rychlé akce
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: 'var(--space-3)',
          }}
        >
          <ShortcutCard
            icon="📝"
            label="Nový úkol"
            description="Vytvoř nový úkol pro modul"
            variant="primary"
            onClick={() => console.log('Create task')}
          />
          <ShortcutCard
            icon="📤"
            label="Nahrát soubory"
            description="Nahraj materiály k úkolům"
            variant="default"
            onClick={() => console.log('Upload files')}
          />
          <ShortcutCard
            icon="📊"
            label="Zobrazit statistiky"
            description="Detailní přehled pokroku"
            variant="default"
            onClick={() => console.log('View stats')}
          />
          <ShortcutCard
            icon="🚀"
            label="Publikovat modul"
            description="Připrav modul k publikaci"
            variant="success"
            onClick={() => console.log('Publish module')}
          />
        </div>
      </section>
    </div>
  );
}
