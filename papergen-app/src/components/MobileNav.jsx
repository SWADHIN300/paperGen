const tabs = [
  { id: 'setup', icon: 'tune', label: 'Setup' },
  { id: 'syllabus', icon: 'menu_book', label: 'Syllabus' },
  { id: 'taxonomy', icon: 'psychology', label: 'Taxonomy' },
  { id: 'settings', icon: 'settings', label: 'Config' },
];

export default function MobileNav({ activePage, onNavigate }) {
  return (
    <nav className="mobile-nav no-print">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`mobile-nav__btn ${activePage === tab.id ? 'mobile-nav__btn--active' : ''}`}
          onClick={() => onNavigate(tab.id)}
        >
          <span className="material-symbols-outlined">{tab.icon}</span>
          <span className="mobile-nav__label">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
