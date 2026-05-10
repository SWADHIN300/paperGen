const pageTabs = [
  { id: 'setup', label: 'Setup' },
  { id: 'syllabus', label: 'Syllabus' },
  { id: 'taxonomy', label: 'Taxonomy' },
  { id: 'sections', label: 'Sections' },
];

export default function Header({ activePage, onNavigate, onToggleSidebar }) {
  return (
    <header className="header no-print" style={{ paddingLeft: 72 }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <span className="header__brand" onClick={() => onNavigate('setup')} style={{ cursor: 'pointer' }}>PaperGen</span>

        <nav className="header__nav">
          {pageTabs.map((tab) => (
            <button
              key={tab.id}
              className={`header__nav-link ${activePage === tab.id ? 'header__nav-link--active' : ''}`}
              onClick={() => onNavigate(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="header__actions">
        <button className="header__icon-btn" onClick={() => window.print()} title="Print">
          <span className="material-symbols-outlined">print</span>
        </button>
        <button className="header__icon-btn" title="Copy">
          <span className="material-symbols-outlined">content_copy</span>
        </button>
        <button className="header__icon-btn" title="Share">
          <span className="material-symbols-outlined">share</span>
        </button>
        <button className="header__export-btn" onClick={() => window.print()}>
          Export PDF
        </button>
      </div>
    </header>
  );
}
