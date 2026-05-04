const navItems = [
  { id: 'setup', icon: 'tune', label: 'Setup' },
  { id: 'taxonomy', icon: 'psychology', label: 'Taxonomy' },
  { id: 'syllabus', icon: 'menu_book', label: 'Syllabus' },
];

export default function Sidebar({ activePage, onNavigate, isOpen, onClose }) {
  return (
    <>
      {/* Overlay backdrop */}
      {isOpen && (
        <div className="sidebar-overlay" onClick={onClose} />
      )}

      <aside className={`sidebar custom-scrollbar ${isOpen ? 'sidebar--open' : ''}`}>
        {/* Header with close button */}
        <div className="sidebar__header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h2 className="sidebar__title">Configuration</h2>
              <p className="sidebar__subtitle">AI Framework v2.4</p>
            </div>
            <button className="sidebar__close-btn" onClick={onClose} title="Close sidebar">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar__nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`sidebar__link ${activePage === item.id ? 'sidebar__link--active' : ''}`}
              onClick={() => {
                onNavigate(item.id);
                onClose?.();
              }}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Generate Button */}
        <div className="sidebar__cta">
          <button className="sidebar__generate-btn">
            Generate Paper
          </button>
        </div>

        {/* Footer Links */}
        <div className="sidebar__footer">
          <button className="sidebar__link">
            <span className="material-symbols-outlined">settings</span>
            <span>Settings</span>
          </button>
          <button className="sidebar__link">
            <span className="material-symbols-outlined">help</span>
            <span>Support</span>
          </button>
        </div>
      </aside>
    </>
  );
}
