import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import MobileNav from './components/MobileNav';
import SetupPage from './pages/SetupPage';
import SyllabusPage from './pages/SyllabusPage';
import TaxonomyPage from './pages/TaxonomyPage';

const pages = {
  setup: SetupPage,
  syllabus: SyllabusPage,
  taxonomy: TaxonomyPage,
};

export default function App() {
  const [activePage, setActivePage] = useState('setup');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pageTransition, setPageTransition] = useState('page-active');

  const navigateTo = (pageId) => {
    if (pageId === activePage) return;

    setPageTransition('page-enter');
    setTimeout(() => {
      setActivePage(pageId);
      setPageTransition('page-active');
    }, 100);
  };

  const ActivePageComponent = pages[activePage] || SetupPage;

  return (
    <>
      {/* Sidebar (slide-in) */}
      <Sidebar
        activePage={activePage}
        onNavigate={navigateTo}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content Area — full-width, no sidebar margin */}
      <div className="main-content">
        <Header
          activePage={activePage}
          onNavigate={navigateTo}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
        />

        <div className={`page-container ${pageTransition}`}>
          <ActivePageComponent />
        </div>
      </div>

      {/* Sidebar toggle button — always visible */}
      <button
        className={`sidebar-toggle no-print ${sidebarOpen ? 'sidebar-toggle--hidden' : ''}`}
        onClick={() => setSidebarOpen(true)}
        title="Open Configuration"
      >
        <span className="material-symbols-outlined">menu</span>
      </button>

      {/* Mobile Bottom Nav */}
      <MobileNav activePage={activePage} onNavigate={navigateTo} />

      {/* FAB */}
      <div className="fab no-print" title="AI Generate">
        <span className="material-symbols-outlined" style={{ fontSize: 28 }}>bolt</span>
      </div>

      {/* Paper Texture Overlay */}
      <div className="paper-texture" />
    </>
  );
}
