/**
 * Orbiso - Main App with React Router
 * Podle handoff §1 a §6
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { AriaLive } from './components/AriaLive';
import { WelcomeDashboard } from './pages/WelcomeDashboard';
import { ModulesOverview } from './pages/ModulesOverview';
import { ModuleProgressTimeline } from './pages/ModuleProgressTimeline';
import { LibraryPlaceholder } from './pages/LibraryPlaceholder';
import { SettingsPlaceholder } from './pages/SettingsPlaceholder';

function App() {
  return (
    <BrowserRouter>
      {/* Global A11y live region */}
      <AriaLive />

      <div
        style={{
          display: 'grid',
          gridTemplateRows: '56px 1fr',
          gridTemplateColumns: '240px 1fr',
          minHeight: '100vh',
        }}
      >
        {/* Header - full width across top */}
        <div style={{ gridRow: '1', gridColumn: '1 / 3' }}>
          <Header />
        </div>

        {/* Sidebar - starts below header */}
        <div style={{ gridRow: '2', gridColumn: '1' }}>
          <Sidebar />
        </div>

        {/* Main content area */}
        <main style={{ gridRow: '2', gridColumn: '2' }}>
          <Routes>
            {/* Redirect root to dashboard */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* Main routes */}
            <Route path="/dashboard" element={<WelcomeDashboard />} />
            <Route path="/modules" element={<ModulesOverview />} />
            <Route path="/modules/:moduleId" element={<ModuleProgressTimeline />} />

            {/* Placeholder routes */}
            <Route path="/library" element={<LibraryPlaceholder />} />
            <Route path="/settings" element={<SettingsPlaceholder />} />

            {/* 404 fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
