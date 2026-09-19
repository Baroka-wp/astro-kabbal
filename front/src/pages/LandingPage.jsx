import React, { useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AstroInputForm from '../components/AstroInputForm';
import { useAstroSession } from '../lib/AstroSessionContext';
import { findPlanet, signOf, formatBirthDate, formatBirthPlace, planetLabel } from '../lib/astroFormat';
import './LandingPage.css';

const MODULES = [
  {
    to: '/theme',
    mark: '☉',
    markClass: 'glyph',
    title: 'Mon thème astro-kabbalistique',
    text: 'Vos planètes projetées sur les dix Sephiroth : zones fluides, nœuds à travailler, génies réparateurs.',
    cta: 'Lire mon thème',
  },
  {
    to: '/explorer',
    mark: 'א',
    markClass: 'hebrew',
    title: 'L’Arbre de Vie et ses 22 sentiers',
    text: 'Chaque sphère, chaque lettre hébraïque, dans le sens de la descente et du retour.',
    cta: 'Explorer l’Arbre',
  },
  {
    to: '/biorythme',
    mark: '∞',
    markClass: 'glyph',
    title: 'Biorythme des 72 anges',
    text: 'Le génie qui accompagne chaque jour de votre année, depuis le degré de votre Soleil natal.',
    cta: 'Voir mon biorythme',
  },
  {
    to: '/reparation',
    mark: 'ת',
    markClass: 'hebrew',
    title: 'Réparation par les 72 génies',
    text: 'La réparation de chaque Sephirah par les génies de son chœur et vos génies réparateurs.',
    cta: 'Ouvrir la Réparation',
  },
];

const STEPS = [
  {
    n: '01',
    title: 'Votre ciel de naissance',
    text: 'Date, heure et ville suffisent. Les positions sont calculées au degré près, maisons et aspects compris.',
  },
  {
    n: '02',
    title: 'Projeté sur l’Arbre',
    text: 'Chaque planète rejoint sa Sephirah. Les aspects difficiles apparaissent comme des tensions entre sphères.',
  },
  {
    n: '03',
    title: 'Une lecture pour cheminer',
    text: 'Pour chaque nœud : son sens, ses signes, le génie réparateur, une méditation et un geste d’intégration.',
  },
];

function ReadingReady({ analysis }) {
  const planets = analysis?.planets || [];
  const trio = ['Soleil', 'Lune', 'Ascendant'].map((name) => ({ name, planet: findPlanet(planets, name) }));
  return (
    <div className="ready-card">
      <span className="eyebrow">Votre lecture est prête</span>
      <h2 className="h3">{formatBirthDate(analysis?.profile?.birth_date)}</h2>
      <p className="muted ready-meta">
        {analysis?.profile?.birth_time} · {formatBirthPlace(analysis?.profile)}
      </p>
      <ul className="ready-trio">
        {trio.map(({ name, planet }) => {
          const sign = signOf(planet?.sign);
          return (
            <li key={name}>
              <span className="ready-trio-glyph glyph">{sign.glyph}</span>
              <span className="ui-label">{planetLabel(name)}</span>
              <span className="ready-trio-sign">{planet ? sign.name : '—'}</span>
            </li>
          );
        })}
      </ul>
      <div className="ready-actions">
        <Link to="/theme" className="btn btn-primary">
          Lire mon thème
        </Link>
        <Link to="/?edit=1" className="btn btn-secondary">
          Modifier mes données
        </Link>
      </div>
    </div>
  );
}

function LandingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { analysis, form, loaded, loading, error, hasReading, analyze } = useAstroSession();

  const isEditMode = useMemo(() => new URLSearchParams(location.search).get('edit') === '1', [location.search]);
  const showForm = !hasReading || isEditMode;

  const handleSubmit = async (formData) => {
    const result = await analyze(formData);
    if (result) navigate('/theme');
  };

  return (
    <div className="landing">
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Astro-Kabbale</span>
            <h1 className="display">
              Votre ciel natal, lu sur l’Arbre de Vie
            </h1>
            <p className="lead">
              Une lecture qui relie vos planètes aux dix Sephiroth, révèle les passages fluides et les nœuds de
              votre chemin, et propose pour chacun un ange, une méditation, un geste.
            </p>
            <ul className="hero-facts">
              <li>
                <strong>10</strong> Sephiroth
              </li>
              <li>
                <strong>22</strong> sentiers
              </li>
              <li>
                <strong>72</strong> anges
              </li>
            </ul>
          </div>

          <div className="hero-panel card">
            {showForm ? (
              <>
                <span className="eyebrow">{hasReading ? 'Modifier mes données' : 'Commencer'}</span>
                <h2 className="h3 hero-panel-title">
                  {hasReading ? 'Vos informations de naissance' : 'Calculez votre thème'}
                </h2>
                {loaded && (
                  <AstroInputForm
                    onSubmit={handleSubmit}
                    loading={loading}
                    error={error}
                    initialValues={form}
                    submitLabel={hasReading ? 'Recalculer mon thème' : 'Calculer mon thème'}
                  />
                )}
                {hasReading && (
                  <Link to="/theme" className="link-arrow hero-panel-back">
                    Revenir à ma lecture →
                  </Link>
                )}
              </>
            ) : (
              <ReadingReady analysis={analysis} />
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Les lectures</span>
            <h2 className="h2">Quatre portes vers le même Arbre</h2>
          </div>
          <div className="modules-grid">
            {MODULES.map((m) => (
              <Link key={m.to} to={m.to} className="module-card">
                <span className={`module-mark ${m.markClass}`} aria-hidden>
                  {m.mark}
                </span>
                <h3 className="module-title">{m.title}</h3>
                <p className="module-text">{m.text}</p>
                <span className="link-arrow">{m.cta} →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-steps">
        <div className="container">
          <div className="section-head center">
            <span className="eyebrow">Comment ça marche</span>
            <h2 className="h2">Trois pas pour entrer dans l’Arbre</h2>
          </div>
          <ol className="steps">
            {STEPS.map((s) => (
              <li key={s.n} className="step">
                <span className="step-n">{s.n}</span>
                <h3 className="step-title">{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section quote-band">
        <div className="container container-narrow">
          <blockquote>
            « Par trente-deux voies merveilleuses de sagesse, il grava son Nom. »
            <cite>Sefer Yetzirah, I, 1</cite>
          </blockquote>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;
