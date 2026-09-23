import React, { useEffect, useMemo, useRef } from 'react';
import './BiorythmeTable.css';
import {
  RONDES,
  YEAR_LENGTH,
  aspectPhase,
  buildBiorythmeRows,
  cycleStartFor,
} from '../lib/biorythme';

const parseDate = (value) =>
  /^\d{4}-\d{2}-\d{2}$/.test(String(value || '')) ? new Date(`${value}T00:00:00`) : null;

const dayDiff = (a, b) => Math.floor((a.getTime() - b.getTime()) / 86400000);

/**
 * Tableau des 365 jours du cycle.
 * Le cycle commence le jour anniversaire, au génie 1 (Vehuiah), et avance d'un génie par jour.
 * La colonne « Degré symbolique » est l'arc parcouru depuis le Soleil natal (5° par génie),
 * et non la position réelle du Soleil.
 */
export default function BiorythmeTable({ natalAbsDegree, birthDate, referenceDate, onReferenceDateChange }) {
  const tableWrapRef = useRef(null);
  const todayRowRef = useRef(null);

  const birth = parseDate(birthDate);
  const reference = parseDate(referenceDate) || new Date();

  const computed = useMemo(() => {
    const start = cycleStartFor(birth, reference);
    const rows = buildBiorythmeRows({ natalAbsDegree: Number(natalAbsDegree) || 0, startDate: start });
    const index = start ? Math.min(YEAR_LENGTH - 1, Math.max(0, dayDiff(reference, start))) : 0;
    const today = rows[index];
    return { rows, index, today, phase: aspectPhase(today.rank), start };
  }, [natalAbsDegree, birthDate, referenceDate]);

  useEffect(() => {
    const row = todayRowRef.current;
    if (!row) return undefined;
    const raf = requestAnimationFrame(() =>
      requestAnimationFrame(() => row.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' }))
    );
    return () => cancelAnimationFrame(raf);
  }, [computed.index]);

  const { today } = computed;

  return (
    <section className="bio-module">
      <div className="bio-today-widget">
        <div className="bio-summary-header">
          <h3>Jour {computed.index + 1} du cycle</h3>
          <label className="bio-summary-date-control">
            <span>Date</span>
            <input
              type="date"
              value={referenceDate || ''}
              onChange={(e) => onReferenceDateChange?.(e.target.value)}
            />
          </label>
        </div>
        <div className="bio-today-grid">
          <div>
            <strong>Génie du jour</strong>
            <span className="font-serif">
              {today.angelNumber}. {today.angel}
            </span>
          </div>
          <div>
            <strong>Ronde</strong>
            <span>{today.ronde}</span>
          </div>
          <div>
            <strong>Aspect en cours</strong>
            <span className="bio-aspect">{computed.phase.label}</span>
          </div>
          <div>
            <strong>Degré symbolique</strong>
            <span>
              <span className="glyph">{today.sign?.glyph}</span> {today.signName} {today.degreeInSign}°
            </span>
          </div>
          <div>
            <strong>Arc depuis le Soleil natal</strong>
            <span className="mono">{today.angle}°</span>
          </div>
          <div>
            <strong>Sephirah du jour</strong>
            <span>{today.sephirah || '—'}</span>
          </div>
        </div>
        <p className="bio-note">
          Le cycle démarre le jour de votre anniversaire, au génie 1 (Vehuiah), et avance d’un génie par jour.
          Chaque génie vaut 5° : la colonne « Degré symbolique » est l’arc parcouru depuis votre Soleil natal, et non
          la position réelle du Soleil. Les cinq rondes ({RONDES.join(', ')}) couvrent 360 jours ; les cinq derniers
          jours de l’année sont hors cycle.
        </p>
      </div>

      <div ref={tableWrapRef} className="bio-table-wrap">
        <table className="bio-table" aria-label="Tableau des 365 jours du biorythme">
          <thead>
            <tr>
              <th>Date</th>
              <th>Jour</th>
              <th>Ronde</th>
              <th>Génie</th>
              <th>Degré symbolique</th>
              <th>Arc</th>
              <th>Sephirah</th>
              <th>Aspect</th>
            </tr>
          </thead>
          <tbody>
            {computed.rows.map((row) => {
              const isToday = row.dayIndex === computed.index;
              const isFirst = row.dayIndex === 0;
              const className = [
                'bio-row',
                row.inCycle ? `bio-ronde-${RONDES.indexOf(row.ronde)}` : 'bio-row-off',
                isToday ? 'bio-row-today' : '',
                isFirst ? 'bio-row-natal' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <tr key={row.dayIndex} className={className} ref={isToday ? todayRowRef : null}>
                  <td className="mono">{row.dateLabel}</td>
                  <td className="mono">{row.dayIndex + 1}</td>
                  <td>{row.ronde}</td>
                  <td className="font-serif">
                    {row.angelNumber}. {row.angel}
                  </td>
                  <td>
                    <span className="glyph">{row.sign?.glyph}</span> {row.signName} {row.degreeInSign}°
                  </td>
                  <td className="mono">{row.angle}°</td>
                  <td>{row.sephirah || '—'}</td>
                  <td className={row.aspect ? 'bio-aspect' : ''}>{row.aspect || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
