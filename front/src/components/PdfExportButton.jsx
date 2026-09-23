import React, { useRef, useState } from 'react';
import { pdf } from '@react-pdf/renderer';
import { saveAs } from 'file-saver';
import './PdfExportButton.css';
import PdfReport from '../pdf/PdfReport';
import TreeOfLife from './TreeOfLife';
import pathsData from '../data/pathsData.json';
import { buildReading } from '../lib/readingModel';
import { buildNatalDescription } from '../lib/natalDescription';
import { captureTreeOfLifePng, captureNatalChartPng } from '../lib/svgToImage';
import { localizeChartSvg } from '../lib/chartSvg';
import { formatBirthDate } from '../lib/astroFormat';

function buildFilename(profile) {
  const date = profile?.birth_date || 'lecture';
  const city = (profile?.city || 'astro').replace(/[^a-z0-9]/gi, '-').toLowerCase();
  return `shem-lecture-${city}-${date}.pdf`;
}

const LABELS = {
  idle: 'Télécharger ma lecture (PDF)',
  capturing: 'Préparation des figures…',
  generating: 'Mise en page du PDF…',
  done: 'PDF téléchargé',
  error: 'Réessayer le téléchargement',
};

const PdfExportButton = ({ analysis, className = 'btn btn-primary' }) => {
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const treeHostRef = useRef(null);

  const busy = status === 'capturing' || status === 'generating';

  const handleExport = async () => {
    if (!analysis) return;
    setError('');
    try {
      setStatus('capturing');
      const svg = treeHostRef.current?.querySelector('.tree-svg') || null;
      const [treeImage, chartImage] = await Promise.all([
        captureTreeOfLifePng({ svg }).catch(() => null),
        captureNatalChartPng(
          localizeChartSvg(analysis?.chart_svg, {
            title: `Thème natal · ${formatBirthDate(analysis?.profile?.birth_date)}`,
          })
        ).catch(() => null),
      ]);

      setStatus('generating');
      const reading = buildReading(analysis);
      const blob = await pdf(
        <PdfReport
          reading={reading}
          description={buildNatalDescription(analysis, reading)}
          chartImage={chartImage}
          treeImage={treeImage}
          generatedAt={new Date()}
        />
      ).toBlob();

      saveAs(blob, buildFilename(analysis?.profile));
      setStatus('done');
      setTimeout(() => setStatus('idle'), 2500);
    } catch (err) {
      console.error('PDF export failed', err);
      setError(err?.message || 'Impossible de générer le PDF.');
      setStatus('error');
    }
  };

  return (
    <div className="pdf-export">
      <button type="button" className={`${className} pdf-export-btn`} onClick={handleExport} disabled={!analysis || busy}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 2v8m0 0L4.8 6.8M8 10l3.2-3.2M3 13h10" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
        <span>{LABELS[status]}</span>
      </button>
      {error && <p className="pdf-export-error">{error}</p>}
      <div ref={treeHostRef} className="pdf-export-tree-host" aria-hidden="true">
        <TreeOfLife
          paths={pathsData?.paths || []}
          onSelectPath={() => {}}
          onSelectSephirah={() => {}}
          astroEnabled
          astroSephirothScores={analysis?.sephiroth_scores || []}
          astroPlanets={analysis?.planets || []}
        />
      </div>
    </div>
  );
};

export default PdfExportButton;
