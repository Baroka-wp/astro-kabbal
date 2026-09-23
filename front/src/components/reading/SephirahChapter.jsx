import React from 'react';
import SimpleMarkdown from '../SimpleMarkdown';
import { aspectOf, formatDegree, planetLabel, signOf, DIGNITY_LABELS, PLANET_GLYPHS } from '../../lib/astroFormat';
import './SephirahChapter.css';

const Labelled = ({ label, children }) =>
  children ? (
    <div className="labelled">
      <dt className="ui-label">{label}</dt>
      <dd>{children}</dd>
    </div>
  ) : null;

export const AngelRemedy = ({ genies = [] }) => {
  if (!genies.length) return null;
  return (
    <div className="angel-remedy">
      <p className="ui-label">
        {genies.length > 1 ? 'Génies réparateurs (les deux extrémités de l’axe)' : 'Génie réparateur'}
      </p>
      {genies.map((g) => (
        <p key={g.number} className="angel-remedy-line">
          <span className="angel-remedy-name">
            {g.number}. {g.nom}
            {g.hebrew ? <span className="angel-remedy-hebrew hebrew"> {g.hebrew}</span> : null}
          </span>
          <span className="angel-remedy-meta">
            {g.degres}
            {g.psaume ? ` · ${g.psaume}` : ''}
          </span>
        </p>
      ))}
    </div>
  );
};

export const AspectReading = ({ item }) => {
  const asp = aspectOf(item.aspect);
  return (
    <article className={`aspect-reading tone-${asp.tone}`}>
      <header className="aspect-reading-head">
        <span className="aspect-reading-glyph glyph" aria-hidden>
          {asp.glyph}
        </span>
        <div>
          <h4 className="aspect-reading-title">
            {asp.label} avec {item.otherLabel}
          </h4>
          <p className="aspect-reading-sub">
            {asp.angle}
            {item.otherMeaning ? ` · ${item.otherMeaning}` : ''}
          </p>
        </div>
      </header>
      {item.rich ? (
        <dl className="aspect-reading-body">
          <Labelled label="Le nœud">
            <SimpleMarkdown source={item.rich.probleme} />
          </Labelled>
          <Labelled label="Effet sur l’Arbre">
            <SimpleMarkdown source={item.rich.resultat_kabalistique} />
          </Labelled>
          <Labelled label="Signes">
            <SimpleMarkdown source={item.rich.symptomes} />
          </Labelled>
          <Labelled label="Si la tension s’installe">
            <SimpleMarkdown source={item.rich.pathologie} />
          </Labelled>
        </dl>
      ) : (
        <p className="aspect-reading-fallback">{item.fallbackText}</p>
      )}
      <AngelRemedy genies={item.genies} />
    </article>
  );
};

const Directional = ({ value, quote }) => {
  if (!value?.main) return null;
  const Tag = quote ? 'blockquote' : 'p';
  return (
    <>
      <Tag className={quote ? 'practice-quote' : undefined}>{value.main}</Tag>
      {value.alt && (
        <>
          <p className="ui-label practice-alt-label">Au retour</p>
          <Tag className={quote ? 'practice-quote' : undefined}>{value.alt}</Tag>
        </>
      )}
    </>
  );
};

const PlanetFacts = ({ chapter }) => {
  const planet = chapter.planet;
  if (!chapter.planetName) return null;
  const sign = signOf(planet?.sign);
  return (
    <div className="chapter-planet">
      <span className="chapter-planet-glyph glyph" aria-hidden>
        {chapter.planetSymbol || PLANET_GLYPHS[chapter.planetName] || '·'}
      </span>
      <div>
        <p className="chapter-planet-name">
          {planetLabel(chapter.planetName)}
          {planet ? ` en ${sign.name}` : ''}
        </p>
        {planet && (
          <p className="chapter-planet-meta">
            {formatDegree(planet.position)} · maison {planet.house || '—'}
            {planet.dignity_status && planet.dignity_status !== 'neutral'
              ? ` · ${DIGNITY_LABELS[planet.dignity_status]}`
              : ''}
          </p>
        )}
        {chapter.secondaryPlanet && (
          <p className="chapter-planet-meta">Aussi : {planetLabel(chapter.secondaryPlanet)}</p>
        )}
      </div>
    </div>
  );
};

export const ChapterBody = ({ chapter, onOpenPath }) => (
  <>
    <div className="chapter-intro">
      <div className="chapter-essence prose">
        <SimpleMarkdown source={chapter.essence} />
      </div>
      <aside className="chapter-aside">
        <PlanetFacts chapter={chapter} />
        {chapter.angel && (
          <p className="chapter-aside-row">
            <span className="ui-label">Ange tutélaire</span>
            <span>
              {chapter.angel.name}
              {chapter.angel.function ? <span className="muted"> — {chapter.angel.function}</span> : null}
            </span>
          </p>
        )}
        {chapter.title && (
          <p className="chapter-aside-row">
            <span className="ui-label">Sefer Yetzirah</span>
            <span>{chapter.title}</span>
          </p>
        )}
      </aside>
    </div>

    {chapter.isTense && (chapter.factors.length > 0 || chapter.blockedSigns.length > 0) && (
      <section className="chapter-block">
        <h4 className="chapter-block-title">Ce qui se joue dans votre thème</h4>
        {chapter.factors.length > 0 && (
          <p>
            {planetLabel(chapter.planetName)} porte {chapter.factors.join(', ')}. Quand {chapter.name} est
            chargée, elle peut se manifester ainsi :
          </p>
        )}
        {chapter.blockedSigns.length > 0 && (
          <ul className="signs-list">
            {chapter.blockedSigns.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        )}
      </section>
    )}

    {chapter.aspects.length > 0 && (
      <section className="chapter-block">
        <h4 className="chapter-block-title">Aspects en jeu</h4>
        <div className="aspect-list">
          {chapter.aspects
            .filter((item) => item.rich)
            .map((item) => (
              <AspectReading key={item.key} item={item} />
            ))}
        </div>
        {chapter.aspects.some((item) => !item.rich) && (
          <div className="aspect-compact">
            <p className="aspect-compact-lead">
              {chapter.aspects.some((item) => item.rich) ? 'Les autres aspects' : 'Ces aspects'} réveillent les
              signes décrits plus haut, chacun avec la couleur de sa planète :
            </p>
            <ul>
              {chapter.aspects
                .filter((item) => !item.rich)
                .map((item) => {
                  const asp = aspectOf(item.aspect);
                  return (
                    <li key={item.key} className={`tone-${asp.tone}`}>
                      <span className="aspect-compact-glyph glyph" aria-hidden>
                        {asp.glyph}
                      </span>
                      <span className="aspect-compact-main">
                        <span className="aspect-compact-title">
                          {asp.label} avec {item.otherLabel}
                        </span>
                        {item.otherMeaning && <span className="aspect-compact-theme"> · {item.otherMeaning}</span>}
                        {item.angel && (
                          <span className="aspect-compact-angel">
                            {item.genies.length > 1 ? 'Génies réparateurs ' : 'Génie réparateur '}
                            {item.genies
                              .map((g) => `${g.number}. ${g.nom} (${g.degres}${g.psaume ? `, ${g.psaume}` : ''})`)
                              .join(' · ')}
                          </span>
                        )}
                      </span>
                    </li>
                  );
                })}
            </ul>
          </div>
        )}
      </section>
    )}

    <section className="chapter-block">
      <h4 className="chapter-block-title">Pratique</h4>
      <div className="practice-grid">
        {chapter.practice.message.main && (
          <div className="practice practice-message">
            <p className="ui-label">Message de {chapter.angel?.name || 'l’ange'}</p>
            <Directional value={chapter.practice.message} quote />
          </div>
        )}
        {chapter.practice.meditation.main && (
          <div className="practice">
            <p className="ui-label">Méditation</p>
            <Directional value={chapter.practice.meditation} />
          </div>
        )}
        {chapter.practice.integration.main && (
          <div className="practice">
            <p className="ui-label">Au quotidien</p>
            <Directional value={chapter.practice.integration} />
          </div>
        )}
      </div>
    </section>

    {(chapter.shadow.demon || chapter.shadow.shadow) && (
      <details className="chapter-shadow">
        <summary>
          <span className="ui-label">Écorce (Qliphah)</span>
          <span className="chapter-shadow-name">
            {chapter.shadow.demon}
            {chapter.shadow.meaning ? <span className="muted"> · {chapter.shadow.meaning}</span> : null}
          </span>
        </summary>
        <div className="chapter-shadow-body">
          {chapter.shadow.shadow && <p>{chapter.shadow.shadow}</p>}
          <p className="chapter-shadow-note">
            La réparation de cette écorce passe par les génies réparateurs ci-dessus et par le chœur de la Sephirah
            (voir Réparation).
          </p>
          <p className="chapter-shadow-source">Table des correspondances : tradition hermétique occidentale (Golden Dawn, Crowley). Les sources rabbiniques citées traitent de la notion d’écorce, non de cette attribution.</p>
        </div>
      </details>
    )}

    {chapter.paths.length > 0 && (
      <div className="chapter-paths">
        <span className="ui-label">Sentiers reliés</span>
        <div className="chapter-paths-list">
          {chapter.paths.map((p) => {
            const other =
              p.connections?.from_number === chapter.id ? p.connections?.to : p.connections?.from;
            return (
              <button key={p.id} type="button" className="path-pill" onClick={() => onOpenPath?.(p.id)}>
                <span className="hebrew">{p.letter?.hebrew}</span>
                <span>
                  {p.letter?.transliteration} <span className="muted">→ {other}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    )}
  </>
);

/**
 * Chapitre de lecture d'une Sephirah. Rendu dans un <details> pour garder la page courte :
 * l'en-tête résume, le corps détaille.
 */
const SephirahChapter = ({ chapter, open, onToggle, onOpenPath }) => {
  const tone = chapter.level?.tone || 'low';
  return (
    <details
      id={`sephirah-${chapter.id}`}
      className={`chapter tone-${tone}`}
      open={open}
      onToggle={(e) => onToggle?.(chapter.id, e.currentTarget.open)}
    >
      <summary className="chapter-summary">
        <span className="chapter-hebrew hebrew" aria-hidden>
          {chapter.hebrew}
        </span>
        <span className="chapter-heading">
          <span className="chapter-title">
            {chapter.name}
            <span className="chapter-meaning"> · {chapter.meaning}</span>
          </span>
          <span className="chapter-sub">
            {chapter.planetName ? `${planetLabel(chapter.planetName)}` : 'Aucune planète'}
            {chapter.aspects.length > 0
              ? ` · ${chapter.aspects.length} aspect${chapter.aspects.length > 1 ? 's' : ''} difficile${chapter.aspects.length > 1 ? 's' : ''}`
              : ''}
          </span>
        </span>
        <span className="chapter-status">
          {chapter.score !== null && <span className={`chip tone-${tone}`}>{chapter.level.label}</span>}
          <span className="chapter-chevron" aria-hidden />
        </span>
      </summary>

      <div className="chapter-body">
        <ChapterBody chapter={chapter} onOpenPath={onOpenPath} />
      </div>
    </details>
  );
};

export default SephirahChapter;
