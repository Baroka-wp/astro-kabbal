import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAstroSession } from '../../lib/AstroSessionContext';
import { findPlanet, signOf, formatBirthDate } from '../../lib/astroFormat';
import './SiteLayout.css';

const Icon = ({ d }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);

const ICONS = {
  home: <Icon d={<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />} />,
  theme: (
    <Icon
      d={
        <>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="2.5" />
        </>
      }
    />
  ),
  tree: (
    <Icon
      d={
        <>
          <circle cx="12" cy="4.5" r="1.8" />
          <circle cx="6.5" cy="9" r="1.8" />
          <circle cx="17.5" cy="9" r="1.8" />
          <circle cx="12" cy="13" r="1.8" />
          <circle cx="12" cy="20" r="1.8" />
          <path d="M12 6.3v4.9M12 14.8v3.4M8 10l2.6 2M16 10l-2.6 2" />
        </>
      }
    />
  ),
  bio: <Icon d={<path d="M3 12h3l2-6 4 12 3-9 2 3h4" />} />,
  tikkoun: <Icon d={<path d="M12 3v18M5 8c2 2 5 2 7 0s5-2 7 0M5 16c2-2 5-2 7 0s5 2 7 0" />} />,
};

const NAV = [
  { to: '/', label: 'Accueil', icon: 'home', end: true },
  { to: '/theme', label: 'Mon thème', icon: 'theme' },
  { to: '/explorer', label: 'Arbre de Vie', icon: 'tree' },
  { to: '/biorythme', label: 'Biorythme', icon: 'bio' },
  { to: '/reparation', label: 'Réparation', icon: 'tikkoun' },
];

/** Logo Shem : trois barres, les trois lettres d'un nom divin. */
export const BrandMark = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 46 46" aria-hidden="true" className="brand-mark">
    <rect width="46" height="46" rx="11" fill="currentColor" />
    <g fill="#fff">
      <rect x="11" y="13" width="5" height="20" rx="2.5" />
      <rect x="20.5" y="9" width="5" height="28" rx="2.5" />
      <rect x="30" y="16" width="5" height="14" rx="2.5" />
    </g>
  </svg>
);

const ProfileCard = ({ analysis }) => {
  const sun = findPlanet(analysis?.planets, 'Soleil');
  const moon = findPlanet(analysis?.planets, 'Lune');
  const asc = findPlanet(analysis?.planets, 'Ascendant');
  return (
    <div className="profile-card">
      <p className="profile-card-date">{formatBirthDate(analysis?.profile?.birth_date)}</p>
      <p className="profile-card-meta">
        {analysis?.profile?.birth_time} · {analysis?.profile?.city}
      </p>
      <p className="profile-card-signs">
        <span title="Soleil">☉ {signOf(sun?.sign).name}</span>
        <span title="Lune">☽ {signOf(moon?.sign).name}</span>
        {asc && <span title="Ascendant">AC {signOf(asc.sign).name}</span>}
      </p>
      <Link to="/?edit=1" className="profile-card-edit">
        Modifier mes données
      </Link>
    </div>
  );
};

export default function SiteLayout({ children }) {
  const { analysis, hasReading } = useAstroSession();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname, location.search]);

  return (
    <div className={`app-shell ${open ? 'nav-open' : ''}`}>
      <header className="topbar">
        <Link to="/" className="brand">
          <BrandMark size={26} />
          <span className="brand-text">Shem</span>
        </Link>
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </header>

      <button type="button" className="sidebar-scrim" aria-hidden tabIndex={-1} onClick={() => setOpen(false)} />

      <aside className="sidebar" aria-label="Navigation principale">
        <Link to="/" className="brand sidebar-brand">
          <BrandMark size={28} />
          <span>
            <span className="brand-text">Shem</span>
            <span className="brand-sub">Astro-Kabbale · les 72 noms</span>
          </span>
        </Link>

        <nav className="sidebar-nav">
          <p className="sidebar-label">Lectures</p>
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `sidebar-link ${isActive ? 'is-active' : ''}`}
            >
              {ICONS[item.icon]}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-foot">
          {hasReading ? (
            <ProfileCard analysis={analysis} />
          ) : (
            <Link to="/" className="btn btn-primary sidebar-cta">
              Calculer mon thème
            </Link>
          )}
          <p className="sidebar-note">Vos données restent dans votre navigateur.</p>
        </div>
      </aside>

      <main className="app-main">
        {children}
        <footer className="app-footer">
          <span>© {new Date().getFullYear()} Shem</span>
          <span>
            Lecture symbolique, pour se connaître et méditer. Elle ne remplace ni un avis médical ni un
            accompagnement psychologique.
          </span>
          <span>Sources : Sefer Yetzirah, Kircher, Godwin, Shem ha-Mephorash · calcul Kerykeion</span>
        </footer>
      </main>
    </div>
  );
}
