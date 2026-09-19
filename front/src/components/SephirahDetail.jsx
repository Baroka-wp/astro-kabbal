import React, { useMemo } from 'react';
import './PathDetail.css';
import './SephirahDetail.css';
import { SheetToolbar } from './PathDetail';
import { ChapterBody } from './reading/SephirahChapter';
import { buildChapter } from '../lib/readingModel';

/** Fiche d'une Sephirah dans l'Arbre : même lecture que « Mon thème », précédée du double mouvement. */
const SephirahDetail = ({ sephirah, onBack, astroSephirahData, astroPlanets, onOpenPath }) => {
  const chapter = useMemo(
    () => (sephirah ? buildChapter(sephirah, astroSephirahData || null, astroPlanets || []) : null),
    [sephirah, astroSephirahData, astroPlanets]
  );
  if (!chapter) return null;

  return (
    <article className="sheet">
      <SheetToolbar onClose={onBack} />

      <header className="sheet-head">
        <span className="sheet-letter sheet-letter-word hebrew">{chapter.hebrew}</span>
        <div>
          <span className="eyebrow">
            Sephirah {chapter.id} · pilier {chapter.pillar}
          </span>
          <h2 className="h2">
            {chapter.name} <span className="sheet-head-meaning">· {chapter.meaning}</span>
          </h2>
          {chapter.score !== null && (
            <p className="sheet-route">
              <span className={`chip tone-${chapter.level.tone}`}>{chapter.level.label}</span>
            </p>
          )}
        </div>
      </header>

      {(chapter.direction.descending || chapter.direction.ascending) && (
        <div className="sephirah-motion">
          {chapter.direction.descending && (
            <div>
              <p className="ui-label">Descente</p>
              <p>{chapter.direction.descending}</p>
            </div>
          )}
          {chapter.direction.ascending && (
            <div>
              <p className="ui-label">Retour</p>
              <p>{chapter.direction.ascending}</p>
            </div>
          )}
        </div>
      )}

      <div className="sephirah-sheet-body">
        <ChapterBody chapter={chapter} onOpenPath={onOpenPath} />
      </div>
    </article>
  );
};

export default SephirahDetail;
