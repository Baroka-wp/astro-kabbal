import './registerFonts';
import React from 'react';
import { Document, Page, Text, View, Image, Link } from '@react-pdf/renderer';
import { styles, COLORS, TONE } from './pdfStyles';
import PdfMarkdown from './PdfMarkdown';
import { buildSynthesis } from '../lib/readingModel';
import { CHOIRS, genie } from '../lib/shemHaMephorash';
import { buildBiorythmeRows } from '../lib/biorythme';
import {
  aspectOf,
  formatBirthDate,
  formatBirthPlace,
  formatDegree as formatDegreeUi,
  planetLabel,
  signOf,
  DIGNITY_LABELS,
} from '../lib/astroFormat';

/* ==========================================================================
   Biorythme : seules les dates clés (rangs qui tombent sur un aspect exact).
   Le tableau complet des 365 jours reste consultable dans l'application.
   ========================================================================== */

/* Le prime (′) n'existe pas dans les polices embarquées : apostrophe droite dans le PDF. */
const formatDegree = (v) => formatDegreeUi(v).replace('′', "'");

const parseIsoDate = (iso) => {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/* ==========================================================================
   Briques
   ========================================================================== */

const ReportPage = ({ profile, children, id }) => (
  <Page size="A4" style={styles.page}>
    <View style={styles.runningHead} fixed>
      <Text>Shem · Lecture astro-kabbalistique</Text>
      <Text>{formatBirthDate(profile?.birth_date)}</Text>
    </View>
    {id ? <View id={id} /> : null}
    {children}
    <Text style={styles.folio} render={({ pageNumber }) => `${pageNumber}`} fixed />
  </Page>
);

const Label = ({ children, style }) => <Text style={[styles.label, style]}>{children}</Text>;

const Chip = ({ tone = 'low', children }) => {
  const t = TONE[tone] || TONE.low;
  return <Text style={[styles.chip, { color: t.fg, backgroundColor: t.bg }]}>{children}</Text>;
};

const Bullets = ({ items }) => (
  <View style={{ marginTop: 2, marginBottom: 4 }}>
    {items.map((item) => (
      <View key={item} style={styles.bulletRow} wrap={false}>
        <Text style={styles.bulletMark}>–</Text>
        <Text style={styles.bulletText}>{item}</Text>
      </View>
    ))}
  </View>
);

const Directional = ({ value, quote }) => {
  if (!value?.main) return null;
  const style = quote ? styles.quote : styles.p;
  return (
    <>
      <Text style={style}>{value.main}</Text>
      {value.alt ? (
        <>
          <Label style={{ marginTop: 4 }}>Au retour</Label>
          <Text style={style}>{value.alt}</Text>
        </>
      ) : null}
    </>
  );
};

const Bar = ({ pct, strong }) => (
  <View style={{ flex: 1, height: 3, backgroundColor: COLORS.rule, borderRadius: 2, marginHorizontal: 8 }}>
    <View
      style={{
        width: `${Math.max(pct, 1)}%`,
        height: 3,
        borderRadius: 2,
        backgroundColor: strong ? COLORS.accent : '#e3b7d2',
      }}
    />
  </View>
);

const AngelLine = ({ genies = [] }) => {
  if (!genies.length) return null;
  return (
    <View style={[styles.box, { backgroundColor: COLORS.accentSoft, marginTop: 8 }]} wrap={false}>
      <Text style={styles.label}>
        {genies.length > 1 ? 'Génies réparateurs (les deux extrémités de l’axe)' : 'Génie réparateur'}
      </Text>
      {genies.map((g) => (
        <Text key={g.number}>
          <Text style={{ fontWeight: 600, fontSize: 11, color: COLORS.accent }}>
            {g.number}. {g.nom}
          </Text>
          <Text style={styles.hebrew}>  {g.hebrew}</Text>
          <Text style={styles.small}>   {g.degres}{g.psaume ? ` · ${g.psaume}` : ''}</Text>
        </Text>
      ))}
    </View>
  );
};

/* ==========================================================================
   Pages
   ========================================================================== */

const Cover = ({ profile, generatedAt, bigThree }) => (
  <Page size="A4" style={styles.cover}>
    <Text style={styles.coverBrand}>Shem</Text>

    <View style={styles.coverCenter}>
      <Text style={[styles.hebrew, { fontSize: 22, color: COLORS.accent }]}>עֵץ חַיִּים</Text>
      <Text style={styles.coverEyebrow}>Lecture astro-kabbalistique</Text>
      <Text style={styles.coverTitle}>Votre ciel natal{'\n'}sur l’Arbre de Vie</Text>
      <View style={styles.coverRule} />
      <View style={styles.coverFacts}>
        <View style={styles.coverFact}>
          <Text style={styles.coverFactLabel}>Naissance</Text>
          <Text style={styles.coverFactValue}>{formatBirthDate(profile?.birth_date)}</Text>
        </View>
        <View style={styles.coverFact}>
          <Text style={styles.coverFactLabel}>Heure</Text>
          <Text style={styles.coverFactValue}>{profile?.birth_time || '—'}</Text>
        </View>
        <View style={styles.coverFact}>
          <Text style={styles.coverFactLabel}>Lieu</Text>
          <Text style={styles.coverFactValue}>{formatBirthPlace(profile)}</Text>
        </View>
      </View>
      <View style={[styles.coverFacts, { marginTop: 22 }]}>
        {bigThree.map(({ name, planet }) => (
          <View key={name} style={styles.coverFact}>
            <Text style={styles.coverFactLabel}>{name === 'Ascendant' ? 'Ascendant' : planetLabel(name)}</Text>
            <Text style={[styles.coverFactValue, { fontSize: 13, color: COLORS.ink2 }]}>
              {planet ? signOf(planet.sign).name : '—'}
            </Text>
          </View>
        ))}
      </View>
    </View>

    <Text style={styles.coverFoot}>
      Préparée le {generatedAt.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
    </Text>
  </Page>
);

const Contents = ({ profile, entries }) => (
  <ReportPage profile={profile}>
    <Text style={styles.part}>Sommaire</Text>
    <Text style={styles.h1}>Ce que contient votre lecture</Text>
    <View style={{ marginTop: 6 }}>
      {entries.map((e, i) => (
        <Link key={e.id} src={`#${e.id}`} style={styles.tocRow}>
          <Text style={styles.tocNum}>{String(i + 1).padStart(2, '0')}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.tocTitle}>{e.title}</Text>
            <Text style={styles.tocDesc}>{e.desc}</Text>
          </View>
        </Link>
      ))}
    </View>

    <View style={[styles.box, { marginTop: 26 }]}>
      <Label>Comment lire ce document</Label>
      <Bullets
        items={[
          'Commencez par l’essentiel : il résume votre ciel et désigne les sphères à travailler.',
          'Chaque zone de travail se lit de façon autonome, dans l’ordre qui vous parle.',
          'Les pratiques (message, méditation, geste quotidien) se vivent une à la fois, sur plusieurs jours.',
          'L’état d’une sphère combine les aspects difficiles (50 %), une dignité affaiblie (30 %) et une maison difficile (20 %) de sa planète.',
        ]}
      />
    </View>
    <Text style={[styles.small, { marginTop: 18 }]}>
      Une lecture symbolique, pour se connaître et méditer. Elle ne remplace ni un avis médical ni un
      accompagnement psychologique.
    </Text>
  </ReportPage>
);

export const Essentials = ({ reading }) => {
  const { dominants } = reading;
  const ranked = [...reading.tense, ...reading.supports];
  return (
    <ReportPage profile={reading.profile} id="essentiel">
      <Text style={styles.part}>I · L’essentiel</Text>
      <Text style={styles.h1}>Votre ciel en quelques mots</Text>
      {buildSynthesis(reading).map((para) => (
        <PdfMarkdown key={para} source={para} style={[styles.lead, { fontSize: 10, marginBottom: 5 }]} />
      ))}

      <View style={{ flexDirection: 'row', marginTop: 8 }} wrap={false}>
        {reading.bigThree.map(({ name, planet, sephirah }, i) => {
          const sign = signOf(planet?.sign);
          return (
            <View
              key={name}
              style={[styles.box, { flex: 1, marginRight: i < 2 ? 8 : 0, marginVertical: 0, padding: 10 }]}
            >
              <Label>{name === 'Ascendant' ? 'Ascendant' : `${planetLabel(name)} en`}</Label>
              <Text
                style={{ fontWeight: 600, fontSize: 11, lineHeight: 1.3, color: COLORS.ink }}
              >
                {planet ? sign.name : '—'}
              </Text>
              {planet ? (
                <Text style={styles.small}>
                  {formatDegree(planet.position)}
                  {planet.house ? ` · maison ${planet.house}` : ''}
                </Text>
              ) : null}
              <Text style={[styles.muted, { marginTop: 4, fontSize: 8.5 }]}>{sign.keywords}</Text>
              {sephirah ? <Text style={[styles.small, { marginTop: 4 }]}>Relié à {sephirah.name}</Text> : null}
            </View>
          );
        })}
      </View>

      <View style={{ flexDirection: 'row', marginTop: 10 }} wrap={false}>
        {[
          ['Éléments', dominants.elements, dominants.topElement],
          ['Modes', dominants.modes, dominants.topMode],
        ].map(([title, items, top], i) => (
          <View key={title} style={{ flex: 1, marginRight: i === 0 ? 24 : 0 }}>
            <Label>{title}</Label>
            {items.map((it) => (
              <View key={it.name} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                <Text style={[styles.small, { width: 48, color: it.name === top ? COLORS.ink : COLORS.ink3 }]}>
                  {it.name}
                </Text>
                <Bar pct={it.pct} strong={it.name === top} />
                <Text style={[styles.small, { width: 26, textAlign: 'right' }]}>{it.pct} %</Text>
              </View>
            ))}
          </View>
        ))}
      </View>

      <Text style={styles.small}>
        Soleil, Lune et Ascendant comptent double dans cette répartition. La carte du ciel affiche ses propres
        pourcentages, calculés sans pondération : ils ne sont pas repris ici.
      </Text>

      <Text style={[styles.h2, { marginTop: 12 }]} minPresenceAhead={120}>
        Votre Arbre en un coup d’œil
      </Text>
      <View style={styles.table}>
        <View style={styles.thRow}>
          <Text style={[styles.th, { width: 22 }]}>#</Text>
          <Text style={[styles.th, { flex: 1.3 }]}>Sephirah</Text>
          <Text style={[styles.th, { flex: 1.5 }]}>Planète</Text>
          <Text style={[styles.th, { flex: 0.9 }]}>Aspects</Text>
          <Text style={[styles.th, { width: 86 }]}>État</Text>
        </View>
        {ranked.map((c) => (
          <View key={c.id} style={[styles.tr, { paddingVertical: 2.5 }]} wrap={false}>
            <Text style={[styles.td, styles.small, { width: 22 }]}>{c.id}</Text>
            <Text style={[styles.td, { flex: 1.3 }]}>
              {c.name} <Text style={styles.muted}>· {c.meaning}</Text>
            </Text>
            <Text style={[styles.td, { flex: 1.5 }]}>
              {c.planetName ? planetLabel(c.planetName) : '—'}
              {c.planet ? <Text style={styles.muted}> en {signOf(c.planet.sign).name}</Text> : null}
            </Text>
            <Text style={[styles.td, { flex: 0.9 }]}>{c.aspects.length || '—'}</Text>
            <View style={{ width: 86 }}>
              <Chip tone={c.level.tone}>{c.score !== null ? c.level.label : '—'}</Chip>
            </View>
          </View>
        ))}
      </View>
    </ReportPage>
  );
};

const TONE_DOT = { soft: COLORS.low, hard: COLORS.high, neutral: COLORS.mid };

const AstralPortrait = ({ reading, description }) => (
  <ReportPage profile={reading.profile} id="portrait">
    <Text style={styles.part}>II · Votre thème astral</Text>
    <Text style={styles.h1}>Ce que dit votre ciel de naissance</Text>
    <Text style={styles.lead}>
      Avant de projeter votre thème sur l’Arbre de Vie, voici ce que l’astrologie y lit : vos luminaires, vos
      planètes personnelles et les aspects qui vous marquent le plus.
    </Text>
    {description.portrait.map((item) => (
      <View key={item.key} style={{ marginBottom: 8 }} wrap={false}>
        <Text style={{ fontWeight: 600, fontSize: 10.5, color: COLORS.ink }}>{item.title}</Text>
        <Text style={styles.p}>{item.text}</Text>
      </View>
    ))}

    <Text style={styles.h2} minPresenceAhead={80}>
      Vos aspects majeurs
    </Text>
    {description.hasAspectData ? (
      <>
        <Text style={styles.p}>
          Un aspect est un angle précis entre deux planètes. Plus l’écart à l’angle exact (l’orbe) est faible, plus
          l’aspect se fait sentir. Voici les plus marquants de votre thème.
        </Text>
        {description.aspects.map((a) => (
          <View key={a.key} style={[styles.tr, { alignItems: 'flex-start', paddingVertical: 7 }]} wrap={false}>
            <View
              style={{ width: 5, height: 5, borderRadius: 3, marginTop: 5, marginRight: 10, backgroundColor: TONE_DOT[a.tone] }}
            />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: 600, color: COLORS.ink }}>
                {a.title}
                <Text style={[styles.small, { fontWeight: 400 }]}>   orbe {a.orb.replace('′', "'")}</Text>
              </Text>
              <Text>{a.text}</Text>
              <Text style={{ color: COLORS.ink }}>{a.advice}</Text>
              {a.dissociated ? <Text style={styles.small}>{a.dissociatedNote}</Text> : null}
              {a.tree ? <Text style={[styles.small, { color: COLORS.accent }]}>{a.tree}</Text> : null}
            </View>
          </View>
        ))}
      </>
    ) : (
      <Text style={styles.small}>Recalculez votre thème dans l’application pour obtenir vos aspects majeurs.</Text>
    )}
  </ReportPage>
);

const MethodStep = ({ n, title }) => (
  <Text style={[styles.h2, { marginTop: 14 }]} minPresenceAhead={90}>
    {n}. {title}
  </Text>
);

const Criterion = ({ letter, title, weight, children }) => (
  <View style={[styles.box, { flex: 1, marginVertical: 0 }]}>
    <Text style={{ fontWeight: 600, color: COLORS.accent, fontSize: 9 }}>
      {letter} · {weight}
    </Text>
    <Text style={{ fontWeight: 600, color: COLORS.ink, marginBottom: 2 }}>{title}</Text>
    <Text style={{ fontSize: 8.5 }}>{children}</Text>
  </View>
);

const Method = ({ reading }) => {
  const top = reading.tense[0];
  const tp = top?.planet;
  const f = tp?.factors || {};
  const nbAspects = (tp?.hard_aspect_links || []).filter(
    (l, i, arr) => arr.findIndex((x) => x.aspect === l.aspect && x.target_planet === l.target_planet) === i
  ).length;
  let example = null;
  reading.tense.some((c) =>
    c.aspects.some((a) => {
      const other = (reading.points || reading.planets).find((p) => p.name === a.other);
      if (a.angel?.number && other) {
        example = { chapter: c, aspect: a, other, g: genie(a.angel.number) };
        return true;
      }
      return false;
    })
  );
  const exChoir = example ? Object.entries(CHOIRS).find(([, c]) => example.g.number >= c.first && example.g.number < c.first + 8) : null;
  const exChoirSeph = exChoir ? reading.chapters.find((c) => c.id === Number(exChoir[0])) : null;

  return (
    <ReportPage profile={reading.profile} id="methode">
      <Text style={styles.part}>III · Du thème à l’Arbre de Vie</Text>
      <Text style={styles.h1}>Comment se construit votre lecture</Text>
      <Text style={styles.lead}>
        Votre lecture suit trois étapes : projeter vos planètes sur les dix Sephiroth, mesurer l’état de chaque
        sphère, puis désigner les génies du Shem ha-Mephorash avec lesquels vous pouvez travailler.
      </Text>

      <MethodStep n="1" title="Du thème astral à l’Arbre de Vie" />
      <Text style={styles.p}>
        Votre thème est calculé pour la date, l’heure et le lieu exacts de votre naissance (zodiaque tropical,
        maisons Placidus). En astrologie kabbalistique, chaque Sephirah correspond à une planète : la position de
        cette planète dans votre thème, avec son signe, sa maison et ses aspects, devient l’état de la sphère.
      </Text>
      <View style={styles.table}>
        <View style={styles.thRow}>
          <Text style={[styles.th, { flex: 1.2 }]}>Sephirah</Text>
          <Text style={[styles.th, { flex: 1 }]}>Planète</Text>
          <Text style={[styles.th, { flex: 1.6 }]}>Dans votre thème</Text>
        </View>
        {reading.chapters.map((c) => (
          <View key={c.id} style={[styles.tr, { paddingVertical: 2.5 }]} wrap={false}>
            <Text style={[styles.td, { flex: 1.2 }]}>
              {c.id}. {c.name} <Text style={styles.muted}>· {c.meaning}</Text>
            </Text>
            <Text style={[styles.td, { flex: 1 }]}>{c.planetName ? planetLabel(c.planetName) : '—'}</Text>
            <Text style={[styles.td, { flex: 1.6 }]}>
              {c.planet
                ? `${signOf(c.planet.sign).name} ${formatDegree(c.planet.position)}${c.planet.retrograde ? ' R' : ''} · maison ${c.planet.house || '—'}`
                : 'Pas de position propre : Malkuth reçoit'}
            </Text>
          </View>
        ))}
      </View>

      <MethodStep n="2" title="Comment les blocages sont déterminés" />
      <Text style={styles.p}>
        Pour chaque sphère, on examine sa planète selon trois critères. Leur somme donne un indice de charge de 0 à
        100.
      </Text>
      <View style={{ flexDirection: 'row', marginVertical: 4 }} wrap={false}>
        <Criterion letter="A" title="Aspects difficiles" weight="50 %">
          Carré (orbe 5°), opposition (10°), quinconce (3°). Chaque aspect vaut un tiers, jusqu’à trois.
        </Criterion>
        <View style={{ width: 6 }} />
        <Criterion letter="B" title="Dignité affaiblie" weight="30 %">
          La planète est en exil ou en chute dans son signe : sa fonction s’exprime avec difficulté.
        </Criterion>
        <View style={{ width: 6 }} />
        <Criterion letter="C" title="Maison difficile" weight="20 %">
          La planète occupe la maison 6, 8 ou 12 : labeur, crises, épreuves cachées.
        </Criterion>
      </View>
      <Text style={styles.p}>
        De 0 à 24 la sphère est fluide, de 25 à 54 en tension, à partir de 55 elle forme un nœud marqué. Une sphère
        qui porte un aspect difficile ou une dignité affaiblie est toujours comptée parmi vos zones de travail.
      </Text>
      {top && tp && (
        <View style={styles.box} wrap={false}>
          <Label>Exemple dans votre thème</Label>
          <Text>
            {top.name} reçoit {planetLabel(top.planetName)}, en {signOf(tp.sign).name}, maison {tp.house}.{' '}
            A : {nbAspects} aspect{nbAspects > 1 ? 's' : ''} difficile{nbAspects > 1 ? 's' : ''}, soit{' '}
            {Math.round(f.aspect_hard?.score || 0)} points. B :{' '}
            {f.weak_dignity?.active ? `${DIGNITY_LABELS[tp.dignity_status] || tp.dignity_status}, soit 30 points` : 'dignité non affaiblie, 0 point'}. C :{' '}
            {f.difficult_house?.active ? `maison ${tp.house}, soit 20 points` : `maison ${tp.house}, 0 point`}. Total :{' '}
            <Text style={styles.bold}>{tp.blocked_score} / 100</Text>, d’où l’état « {top.level.label} ».
          </Text>
        </View>
      )}

      <MethodStep n="3" title="Comment sont déterminés vos génies" />
      <Text style={styles.p}>
        Les 72 génies portent les 72 noms divins du Shem ha-Mephorash. Chaque nom de trois lettres est tiré de trois
        versets de l’Exode (14:19-21), qui comptent chacun 72 lettres : la première lettre du verset 19, la dernière du
        verset 20, la première du verset 21 forment le premier nom, et ainsi de suite. On y ajoute le suffixe divin El
        ou Yah.
      </Text>
      <Text style={styles.p}>
        Chaque génie régit 5° du zodiaque, à partir de 0° Bélier : Vehuiah de 0° à 5° Bélier, Yeliel de 5° à 10°, et
        ainsi de suite jusqu’à Mumiah, de 25° à 30° Poissons. De Kether à Yesod, chaque Sephirah gouverne un chœur de
        huit génies ; Malkuth n’a pas de chœur propre et reçoit les neuf autres.
      </Text>
      <View style={styles.table} wrap={false}>
        <View style={styles.thRow}>
          <Text style={[styles.th, { flex: 1 }]}>Sephirah</Text>
          <Text style={[styles.th, { flex: 1 }]}>Chœur</Text>
          <Text style={[styles.th, { flex: 1.6 }]}>Génies</Text>
        </View>
        {Object.entries(CHOIRS).map(([id, c]) => (
          <View key={id} style={[styles.tr, { paddingVertical: 2 }]}>
            <Text style={[styles.td, { flex: 1 }]}>{reading.chapters.find((x) => x.id === Number(id))?.name}</Text>
            <Text style={[styles.td, { flex: 1 }]}>{c.choir}</Text>
            <Text style={[styles.td, { flex: 1.6 }]}>
              {c.first} à {c.first + 7} · {genie(c.first).name} … {genie(c.first + 7).name}
            </Text>
          </View>
        ))}
      </View>
      <Text style={styles.p}>
        <Text style={styles.bold}>Le génie réparateur</Text> d’un aspect difficile est celui qui régit le degré exact
        de la planète en aspect. C’est lui que l’on invoque pour réparer la sphère touchée.
      </Text>
      {example && (
        <View style={styles.box} wrap={false}>
          <Label>Exemple dans votre thème</Label>
          <Text>
            {example.chapter.name} ({planetLabel(example.chapter.planetName)}) reçoit un{aspectOf(example.aspect.aspect).label === 'Opposition' ? 'e' : ''}{' '}
            {aspectOf(example.aspect.aspect).label.toLowerCase()} de {example.aspect.otherLabel}.{' '}
            {planetLabel(example.other.name)} est à {formatDegree(example.other.position)}{' '}
            {signOf(example.other.sign).name} : ce degré tombe dans la tranche {example.g.range}, régie par le génie n°{' '}
            {example.g.number}, <Text style={styles.bold}>{example.g.name}</Text>{' '}
            <Text style={styles.hebrew}>{example.g.hebrew}</Text>
            {exChoirSeph ? `, du chœur des ${exChoir[1].choir} (${exChoirSeph.name})` : ''}.
          </Text>
        </View>
      )}
      <Text style={styles.p}>
        La partie « Vos génies » donne aussi, pour chacun de vos points, le{' '}
        <Text style={styles.bold}>génie qui régit son degré</Text>. Le{' '}
        <Text style={styles.bold}>biorythme</Text>, lui, suit un autre principe : le cycle commence par Vehuiah le jour
        de votre anniversaire et avance d’un génie par jour, chaque génie valant un arc de 5° depuis votre Soleil
        natal.
      </Text>

      <MethodStep n="4" title="Conventions retenues" />
      <Bullets
        items={[
          'Maisons Placidus strict : une planète juste avant un angle reste dans la maison précédente (pas de règle des 5°).',
          'Les angles et les nœuds vont par paires : un aspect à l’un vaut pour l’axe entier et n’est compté qu’une fois.',
          'Une opposition à un angle se lit comme une conjonction à l’angle opposé : elle n’est pas comptée comme tension.',
          'Les aspects entre deux angles dépendent du système de maisons : ils ne figurent pas dans les aspects majeurs.',
          'Les aspects hors signe (dissociés) sont signalés, sans pondération particulière.',
          'Psaume et vertus de chaque génie proviennent de deux sources recoupées, vérifiées sur le texte hébreu ; le génie contraire, faute de source, n’est pas indiqué.',
        ]}
      />
    </ReportPage>
  );
};

const FigurePage = ({ profile, id, part, title, intro, image, caption }) => (
  <ReportPage profile={profile} id={id}>
    <Text style={styles.part}>{part}</Text>
    <Text style={styles.h1}>{title}</Text>
    <Text style={styles.lead}>{intro}</Text>
    {image ? (
      <View style={styles.figure}>
        <Image src={image} style={{ width: '100%', maxHeight: 520, objectFit: 'contain' }} />
        <Text style={styles.caption}>{caption}</Text>
      </View>
    ) : (
      <Text style={styles.small}>Figure indisponible pour cet export.</Text>
    )}
  </ReportPage>
);

const RichAspect = ({ item }) => {
  const asp = aspectOf(item.aspect);
  const color = COLORS[asp.tone] || COLORS.square;
  const rows = [
    ['Le nœud', item.rich.probleme],
    ['Effet sur l’Arbre', item.rich.resultat_kabalistique],
    ['Signes', item.rich.symptomes],
    ['Si la tension s’installe', item.rich.pathologie],
  ].filter(([, v]) => v);
  return (
    <View style={{ borderLeftWidth: 1.2, borderLeftColor: color, paddingLeft: 12, marginTop: 10 }}>
      <View wrap={false}>
        <Text style={{ fontWeight: 600, fontSize: 11, color: COLORS.ink }}>
          {asp.label} avec {item.otherLabel}
        </Text>
        <Text style={[styles.small, { marginBottom: 4 }]}>
          {asp.angle}
          {item.otherMeaning ? ` · ${item.otherMeaning}` : ''}
        </Text>
      </View>
      {rows.map(([label, value]) => (
        <View key={label} style={{ marginBottom: 3 }} wrap={false}>
          <Label>{label}</Label>
          <PdfMarkdown source={value} style={{ marginBottom: 0 }} />
        </View>
      ))}
      <AngelLine genies={item.genies} />
    </View>
  );
};

const CompactAspects = ({ items, hasRich }) => (
  <View style={{ marginTop: 10 }}>
    <Text style={styles.p}>
      {hasRich ? 'Les autres aspects' : 'Ces aspects'} réveillent les signes décrits plus haut, chacun avec la
      couleur de sa planète :
    </Text>
    {items.map((item) => {
      const asp = aspectOf(item.aspect);
      return (
        <View key={item.key} style={styles.tr} wrap={false}>
          <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: COLORS[asp.tone], marginRight: 10 }} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: COLORS.ink }}>
              {asp.label} avec {item.otherLabel}
              {item.otherMeaning ? <Text style={[styles.italic, styles.muted]}> · {item.otherMeaning}</Text> : null}
            </Text>
            {item.genies?.length ? (
              <Text style={styles.small}>
                {item.genies.length > 1 ? 'Génies réparateurs ' : 'Génie réparateur '}
                {item.genies
                  .map((g) => `${g.number}. ${g.nom} (${g.degres}${g.psaume ? `, ${g.psaume}` : ''})`)
                  .join(' · ')}
              </Text>
            ) : null}
          </View>
        </View>
      );
    })}
  </View>
);

const ChapterHead = ({ chapter, kicker }) => (
  <View wrap={false}>
    <Text style={styles.part}>{kicker}</Text>
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
      <Text style={[styles.h1, { marginBottom: 2 }]}>
        {chapter.name}
        <Text style={{ fontWeight: 400, color: COLORS.ink3 }}> · {chapter.meaning}</Text>
      </Text>
      <Text style={[styles.hebrew, { fontSize: 15, color: COLORS.accent, marginBottom: 6 }]}>{chapter.hebrew}</Text>
    </View>
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, marginBottom: 10 }}>
      {chapter.score !== null ? <Chip tone={chapter.level.tone}>{chapter.level.label}</Chip> : null}
      <Text style={[styles.small, { marginLeft: 10 }]}>
        {chapter.planetName ? planetLabel(chapter.planetName) : 'Aucune planète'}
        {chapter.planet
          ? ` en ${signOf(chapter.planet.sign).name} ${formatDegree(chapter.planet.position)} · maison ${
              chapter.planet.house || '—'
            }`
          : ''}
        {chapter.planet?.dignity_status && chapter.planet.dignity_status !== 'neutral'
          ? ` · ${DIGNITY_LABELS[chapter.planet.dignity_status]}`
          : ''}
        {chapter.angel ? `   ·   Ange tutélaire ${chapter.angel.name}` : ''}
      </Text>
    </View>
  </View>
);

const WorkChapter = ({ chapter, index, total, profile }) => {
  const rich = chapter.aspects.filter((a) => a.rich);
  const other = chapter.aspects.filter((a) => !a.rich);
  const s = chapter.shadow;
  return (
    <ReportPage profile={profile} id={index === 0 ? 'zones' : undefined}>
      <ChapterHead chapter={chapter} kicker={`IV · Zone de travail ${index + 1} sur ${total}`} />
      <PdfMarkdown source={chapter.essence} style={{ fontSize: 10, color: COLORS.ink }} />

      {(chapter.factors.length > 0 || chapter.blockedSigns.length > 0) && (
        <View>
          <Text style={styles.h2} minPresenceAhead={60}>
            Ce qui se joue dans votre thème
          </Text>
          {chapter.factors.length > 0 && (
            <Text style={styles.p}>
              {planetLabel(chapter.planetName)} porte {chapter.factors.join(', ')}. Quand {chapter.name} est chargée,
              elle peut se manifester ainsi :
            </Text>
          )}
          <Bullets items={chapter.blockedSigns} />
        </View>
      )}

      <Text style={styles.small}>
        Si l’une de ces difficultés vous pèse durablement, parlez-en à un professionnel de santé : cette lecture ne
        remplace pas un accompagnement.
      </Text>

      {chapter.aspects.length > 0 && (
        <View>
          <Text style={styles.h2} minPresenceAhead={80}>
            Aspects en jeu
          </Text>
          {rich.map((item) => (
            <RichAspect key={item.key} item={item} />
          ))}
          {other.length > 0 && <CompactAspects items={other} hasRich={rich.length > 0} />}
        </View>
      )}

      <Text style={styles.h2} minPresenceAhead={80}>
        Pratique
      </Text>
      {chapter.practice.message.main ? (
        <View wrap={false}>
          <Label>Message de {chapter.angel?.name || 'l’ange'}</Label>
          <Directional value={chapter.practice.message} quote />
        </View>
      ) : null}
      {chapter.practice.meditation.main ? (
        <View>
          <Label style={{ marginTop: 6 }}>Méditation</Label>
          <Directional value={chapter.practice.meditation} />
        </View>
      ) : null}
      {chapter.practice.integration.main ? (
        <View wrap={false}>
          <Label style={{ marginTop: 6 }}>Au quotidien</Label>
          <Directional value={chapter.practice.integration} />
        </View>
      ) : null}

      {(s.demon || s.shadow) && (
        <View style={[styles.box, { marginTop: 12 }]}>
          <Label>Écorce (Qliphah)</Label>
          <Text style={{ fontWeight: 600, fontSize: 11, color: COLORS.ink }}>
            {s.demon}
            {s.meaning ? <Text style={{ fontWeight: 400, color: COLORS.ink3 }}> · {s.meaning}</Text> : null}
          </Text>
          {s.shadow ? <Text style={[styles.p, { marginTop: 3 }]}>{s.shadow}</Text> : null}
          <Text style={styles.small}>
            Réparation : génies réparateurs ci-dessus et chœur de la Sephirah.{s.source ? `  ·  ${s.source}` : ''}
          </Text>
        </View>
      )}

      {chapter.paths.length > 0 && (
        <Text style={[styles.small, { marginTop: 10 }]}>
          Sentiers reliés :{' '}
          {chapter.paths
            .map((p) => {
              const other2 = p.connections?.from_number === chapter.id ? p.connections?.to : p.connections?.from;
              return `${p.letter?.transliteration} (vers ${other2})`;
            })
            .join(' · ')}
        </Text>
      )}
    </ReportPage>
  );
};

const Supports = ({ reading }) => (
  <ReportPage profile={reading.profile} id="appuis">
    <Text style={styles.part}>V · Vos appuis</Text>
    <Text style={styles.h1}>Les sphères où l’énergie circule</Text>
    <Text style={styles.lead}>
      Ces sphères ne portent pas de tension notable. Elles sont vos ressources : on s’y appuie pour traverser les
      zones de travail.
    </Text>
    {reading.supports.map((c) => (
      <View key={c.id} style={{ marginTop: 14 }}>
        <View wrap={false}>
          <View style={styles.rule} />
          <Text style={{ fontWeight: 600, fontSize: 11, color: COLORS.ink }}>
            {c.name}
            <Text style={{ fontWeight: 400, color: COLORS.ink3 }}> · {c.meaning}</Text>
            <Text style={[styles.hebrew, { fontSize: 13, color: COLORS.accent }]}>   {c.hebrew}</Text>
          </Text>
          <Text style={[styles.small, { marginBottom: 6 }]}>
            {c.planetName ? planetLabel(c.planetName) : ''}
            {c.planet ? ` en ${signOf(c.planet.sign).name} · maison ${c.planet.house || '—'}` : ''}
            {c.angel ? `   ·   Ange tutélaire ${c.angel.name}` : ''}
          </Text>
          <PdfMarkdown source={c.essence} />
        </View>
        {c.practice.message.main ? <Text style={styles.quote}>{c.practice.message.main}</Text> : null}
        {c.practice.integration.main ? (
          <View wrap={false}>
            <Label style={{ marginTop: 4 }}>Au quotidien</Label>
            <Text style={styles.p}>{c.practice.integration.main}</Text>
          </View>
        ) : null}
      </View>
    ))}
  </ReportPage>
);

const Angels = ({ reading }) => (
  <ReportPage profile={reading.profile} id="anges">
    <Text style={styles.part}>VI · Vos génies</Text>
    <Text style={styles.h1}>Les génies du Shem ha-Mephorash</Text>
    <Text style={styles.lead}>
      Chaque génie régit 5° du zodiaque. Le tableau ci-dessous donne, pour chacun de vos points, le génie qui régit
      son degré. Les génies réparateurs de vos aspects, eux, figurent dans chaque zone de travail.
    </Text>
    <View style={styles.table}>
      <View style={styles.thRow}>
        <Text style={[styles.th, { flex: 1.2 }]}>Point</Text>
        <Text style={[styles.th, { flex: 1.3 }]}>Position</Text>
        <Text style={[styles.th, { flex: 1.6 }]}>Génie du degré</Text>
        <Text style={[styles.th, { flex: 1.3 }]}>Tranche</Text>
        <Text style={[styles.th, { flex: 1.1 }]}>Chœur</Text>
        <Text style={[styles.th, { flex: 1.1 }]}>Psaume</Text>
      </View>
      {reading.angels.map(({ planet, quinary }) => {
        const choir = quinary ? Object.values(CHOIRS).find((c) => quinary.number >= c.first && quinary.number < c.first + 8) : null;
        return (
          <View key={planet.name} style={[styles.tr, { paddingVertical: 3 }]} wrap={false}>
            <Text style={[styles.td, { flex: 1.2 }]}>{planetLabel(planet.name)}</Text>
            <Text style={[styles.td, { flex: 1.3 }]}>
              {signOf(planet.sign).name} {formatDegree(planet.position)}
              {planet.retrograde ? ' R' : ''}
            </Text>
            <Text style={[styles.td, { flex: 1.6, fontWeight: 600, color: COLORS.accent }]}>
              {quinary ? `${quinary.number}. ${quinary.name}` : '—'}
            </Text>
            <Text style={[styles.td, styles.small, { flex: 1.3 }]}>{quinary?.range || ''}</Text>
            <Text style={[styles.td, styles.small, { flex: 1.1 }]}>{choir?.choir || ''}</Text>
            <Text style={[styles.td, styles.small, { flex: 1.1 }]}>{genie(quinary?.number)?.psalm || '—'}</Text>
          </View>
        );
      })}
    </View>
    <Text style={styles.small}>Psaume et vertus proviennent de deux sources recoupées : le tableau de Wikipédia d’après Rudd (2007) et la « Clavicule de la Sacrée Cabale » (manuscrit BnF 12301). Chaque référence a été vérifiée sur le texte massorétique. Le génie contraire, faute de source vérifiable, n’est pas indiqué.</Text>
  </ReportPage>
);

const KeyDays = ({ reading }) => {
  const sun = reading.planets.find((p) => p?.name === 'Soleil');
  const start = parseIsoDate(reading.profile?.birth_date);
  if (!sun || !start) return null;
  const rows = buildBiorythmeRows({ natalAbsDegree: sun.absolute_degree, startDate: start }).filter((r) => r.aspect);
  if (!rows.length) return null;
  return (
    <ReportPage profile={reading.profile} id="biorythme">
      <Text style={styles.part}>Annexe · Biorythme</Text>
      <Text style={styles.h1}>Les dates clés de votre année</Text>
      <Text style={styles.lead}>
        À partir de votre anniversaire, chaque jour est confié à l’un des 72 génies, dans l’ordre. Le rang du jour
        marque un arc de 5° depuis votre Soleil natal. Voici les jours qui tombent sur un aspect exact ; le tableau
        complet des 365 jours reste consultable dans l’application.
      </Text>
      <View style={styles.table}>
        <View style={styles.thRow}>
          <Text style={[styles.th, { flex: 1.3 }]}>Date</Text>
          <Text style={[styles.th, { flex: 0.6 }]}>Jour</Text>
          <Text style={[styles.th, { flex: 0.9 }]}>Ronde</Text>
          <Text style={[styles.th, { flex: 1.5 }]}>Génie</Text>
          <Text style={[styles.th, { flex: 0.7 }]}>Arc</Text>
          <Text style={[styles.th, { flex: 1.1 }]}>Sephirah</Text>
          <Text style={[styles.th, { flex: 1.2 }]}>Aspect</Text>
        </View>
        {rows.map((r) => (
          <View key={r.dayIndex} style={[styles.tr, { paddingVertical: 3.5 }]} wrap={false}>
            <Text style={[styles.td, { flex: 1.3 }]}>{r.dateLongLabel}</Text>
            <Text style={[styles.td, styles.small, { flex: 0.6 }]}>{r.dayIndex + 1}</Text>
            <Text style={[styles.td, styles.small, { flex: 0.9 }]}>{r.ronde}</Text>
            <Text style={[styles.td, { flex: 1.5 }]}>
              {r.angelNumber}. {r.angel}
            </Text>
            <Text style={[styles.td, styles.small, { flex: 0.7 }]}>{r.angle}°</Text>
            <Text style={[styles.td, { flex: 1.1, color: COLORS.accent }]}>{r.sephirah}</Text>
            <Text style={[styles.td, styles.small, { flex: 1.2 }]}>{r.aspect}</Text>
          </View>
        ))}
      </View>
    </ReportPage>
  );
};

/* ==========================================================================
   Document
   ========================================================================== */

const PdfReport = ({ reading, description, chartImage, treeImage, generatedAt = new Date() }) => {
  if (!reading) return null;
  const profile = reading.profile;
  const entries = [
    { id: 'essentiel', title: 'L’essentiel', desc: 'Synthèse, Soleil-Lune-Ascendant, dominantes, état de l’Arbre.' },
    description && { id: 'portrait', title: 'Votre thème astral', desc: 'Vos planètes personnelles et vos aspects majeurs, expliqués.' },
    { id: 'methode', title: 'Du thème à l’Arbre de Vie', desc: 'Comment la lecture est construite : correspondances, blocages, génies.' },
    reading.tense.length > 0 && {
      id: 'zones',
      title: 'Vos zones de travail',
      desc: `${reading.tense.length} sphère${reading.tense.length > 1 ? 's' : ''} : ${reading.tense.map((c) => c.name).join(', ')}.`,
    },
    reading.supports.length > 0 && {
      id: 'appuis',
      title: 'Vos appuis',
      desc: reading.supports.map((c) => c.name).join(', '),
    },
    { id: 'anges', title: 'Vos génies', desc: 'Le génie du Shem ha-Mephorash de chaque planète.' },
    { id: 'biorythme', title: 'Annexe · Biorythme', desc: 'Les dates clés de votre année.' },
  ].filter(Boolean);

  return (
    <Document author="Shem" title="Lecture astro-kabbalistique" subject="Carte natale projetée sur l’Arbre de Vie">
      <Cover profile={profile} generatedAt={generatedAt} bigThree={reading.bigThree} />
      <Contents profile={profile} entries={entries} />
      <Essentials reading={reading} />
      {description && <AstralPortrait reading={reading} description={description} />}
      {chartImage && (
        <FigurePage
          profile={profile}
          id="carte"
          part="II · Votre thème astral"
          title="Votre carte du ciel"
          intro="Planètes, signes et maisons tels qu’ils étaient disposés au moment et au lieu de votre naissance."
          image={chartImage}
          caption="Thème natal calculé avec Kerykeion"
        />
      )}
      <Method reading={reading} />
      {treeImage && (
        <FigurePage
          profile={profile}
          id="arbre"
          part="III · Du thème à l’Arbre de Vie"
          title="Votre thème projeté sur l’Arbre"
          intro="Chaque sphère reçoit la planète qui lui correspond. Les lignes en pointillés sont les aspects difficiles qui relient deux sphères."
          image={treeImage}
          caption="Sphères teintées selon leur état · pointillés : carré, opposition, quinconce"
        />
      )}
      {reading.tense.map((chapter, i) => (
        <WorkChapter key={chapter.id} chapter={chapter} index={i} total={reading.tense.length} profile={profile} />
      ))}
      {reading.supports.length > 0 && <Supports reading={reading} />}
      <Angels reading={reading} />
      <KeyDays reading={reading} />
    </Document>
  );
};

export default PdfReport;
