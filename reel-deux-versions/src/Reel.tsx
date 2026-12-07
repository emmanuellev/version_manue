import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, getStaticFiles} from 'remotion';
import {CLIP_DEBUT, FPS, SCENES, Scene, VOIX_REPRISE, motsDe, sceneAt} from './timeline';
import {SANS, SERIF} from './polices';

// ---------- Palette ----------
const C = {
  papier: '#F6F3EF',
  carte: '#FCFAF7',
  encre: '#1E1A17',
  terra: '#C8643B',
  doux: '#8C7E74',
  trait: '#E4DCD3',
  rose: '#EEC7C4',
  sauge: '#D5E4CF',
  beurre: '#F5EBB5',
  lilas: '#E8CFE6',
  gris: '#E6E1DB',
  vert: '#CFE6C8',
  vertTexte: '#3E7139',
};
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
const X = 90; // marge gauche
const CONTENU = 610; // haut de la zone de contenu

// ---------- Aides d'animation ----------
const prog = (f: number, debut: number, duree = 16) => interpolate(f, [debut, debut + duree], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE});
const entre = (f: number, debut: number, dist = 16, duree = 16): React.CSSProperties => {
  const p = prog(f, debut, duree);
  return {opacity: p, transform: `translateY(${(1 - p) * dist}px)`};
};
const sortie = (f: number, fin: number, duree = 10) => interpolate(f, [fin - duree, fin], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE});
const tape = (texte: string, f: number, debut: number, cps = 24) => {
  const n = Math.max(0, Math.floor(((f - debut) / FPS) * cps));
  return Array.from(texte).slice(0, n).join('');
};

// Dans une scène plus courte que prévu, les animations sont accélérées (k > 1)
const SceneCtx = React.createContext({k: 1, fin: 90});
const useF = () => {
  const {k, fin} = React.useContext(SceneCtx);
  return {f: useCurrentFrame() * k, fin: fin * k};
};

// ---------- Décor ----------
const Fond: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const hx = 540 + Math.sin(t * 0.35) * 260;
  const hy = 860 + Math.cos(t * 0.27) * 340;
  return (
    <AbsoluteFill style={{background: C.papier}}>
      <div style={{position: 'absolute', left: hx - 650, top: hy - 650, width: 1300, height: 1300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(236,196,182,0.55) 0%, rgba(240,214,200,0.28) 40%, rgba(246,243,239,0) 70%)'}} />
      <div style={{position: 'absolute', left: 1080 - hx - 400, top: 1920 - hy - 300, width: 800, height: 800, borderRadius: '50%', background: 'radial-gradient(circle, rgba(242,222,196,0.45) 0%, rgba(246,243,239,0) 70%)'}} />
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: 0.32}}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" seed={3} />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.55" />
          </feComponentTransfer>
        </filter>
        <rect width="1080" height="1920" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

const Soleil: React.FC<{taille?: number}> = ({taille = 22}) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke={C.terra} strokeWidth={1.4} strokeLinecap="round">
    <circle cx="12" cy="12" r="4" />
    {Array.from({length: 8}).map((_, i) => {
      const a = (i * Math.PI) / 4;
      return <line key={i} x1={12 + Math.cos(a) * 7} y1={12 + Math.sin(a) * 7} x2={12 + Math.cos(a) * 10.2} y2={12 + Math.sin(a) * 10.2} />;
    })}
  </svg>
);

// Barre de progression (4 étapes de la méthode) + signature
const Entete: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const etapes = [5, 6, 7, 8].map((id) => SCENES.find((s) => s.id === id)!);
  return (
    <div style={{position: 'absolute', top: 118, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, ...entre(f, 2, 10)}}>
      <div style={{display: 'flex', gap: 10, width: 420}}>
        {etapes.map((s) => {
          const p = interpolate(t, [s.start + 0.15, s.start + 0.85], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE});
          return (
            <div key={s.id} style={{flex: 1, height: 5, borderRadius: 4, background: C.trait, overflow: 'hidden'}}>
              <div style={{width: `${p * 100}%`, height: '100%', background: C.terra, borderRadius: 4}} />
            </div>
          );
        })}
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, fontFamily: SANS, fontWeight: 700, fontSize: 23, letterSpacing: '0.32em', color: C.encre}}>
        <div style={{width: 64, height: 1.5, background: C.encre, opacity: 0.55}} />
        <Soleil />
        <span style={{marginRight: '-0.32em'}}>VERSION MANUE</span>
        <div style={{width: 64, height: 1.5, background: C.encre, opacity: 0.55}} />
      </div>
    </div>
  );
};

// ---------- Titre de scène ----------
const Titre: React.FC<{s: Scene}> = ({s}) => {
  const f = useCurrentFrame();
  const dur = (s.end - s.start) * FPS;
  const o = s.id === 11 ? 1 : sortie(f, dur, 9);
  const [l1, l2] = s.titre;
  const base: React.CSSProperties = {fontFamily: SERIF, lineHeight: 1.02, letterSpacing: '-0.01em'};
  return (
    <div style={{position: 'absolute', top: 290, left: s.centre ? 0 : X, right: s.centre ? 0 : X, textAlign: s.centre ? 'center' : 'left', opacity: o}}>
      <div style={{...base, fontWeight: 600, fontSize: s.centre ? 150 : 112, color: C.encre, ...entre(f, 0, 18, 18)}}>{l1}</div>
      {l2 && <div style={{...base, fontWeight: 500, fontStyle: 'italic', fontSize: 120, color: C.terra, ...entre(f, 7, 18, 18)}}>{l2}</div>}
    </div>
  );
};

// ---------- Briques ----------
const Carte: React.FC<{style?: React.CSSProperties; children?: React.ReactNode}> = ({style, children}) => (
  <div style={{background: C.carte, borderRadius: 24, boxShadow: '0 14px 40px rgba(70,48,36,0.08), 0 2px 6px rgba(70,48,36,0.05)', padding: '38px 42px', ...style}}>{children}</div>
);
const Pastille: React.FC<{fond: string; children: React.ReactNode; taille?: number; style?: React.CSSProperties; couleur?: string}> = ({fond, children, taille = 22, style, couleur = C.encre}) => (
  <span style={{display: 'inline-flex', alignItems: 'center', gap: 10, background: fond, color: couleur, fontFamily: SANS, fontWeight: 800, fontSize: taille, letterSpacing: '0.16em', textTransform: 'uppercase', padding: `${taille * 0.5}px ${taille * 0.95}px`, borderRadius: 999, whiteSpace: 'nowrap', ...style}}>{children}</span>
);
const Coche: React.FC<{p: number; taille?: number}> = ({p, taille = 44}) => (
  <div style={{width: taille, height: taille, borderRadius: '50%', border: `2.5px solid ${p > 0 ? C.terra : C.trait}`, background: p > 0 ? C.terra : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>
    <svg width={taille * 0.55} height={taille * 0.55} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12.5l5 5L20 6.5" strokeDasharray={30} strokeDashoffset={30 * (1 - p)} />
    </svg>
  </div>
);
const Curseur: React.FC = () => <span style={{display: 'inline-block', width: 3, height: '0.95em', background: C.terra, marginLeft: 4, verticalAlign: '-0.12em'}} />;

// ---------- Scènes ----------
const S1: React.FC = () => {
  const {f, fin} = useF();
  const o = sortie(f, fin, 9);
  return (
    <div style={{position: 'absolute', top: CONTENU + 60, left: X, right: X, height: 640, opacity: o}}>
      <Carte style={{position: 'absolute', left: 0, top: 0, width: 560, height: 430, ...entre(f, 16, 20, 18), transform: `${entre(f, 16, 20, 18).transform} rotate(-3deg)`}}>
        <Pastille fond={C.gris}>Version subie</Pastille>
        {[0.9, 0.75, 0.82].map((w, i) => (
          <div key={i} style={{height: 18, width: `${w * 100}%`, background: C.gris, borderRadius: 9, marginTop: i ? 26 : 46}} />
        ))}
      </Carte>
      <Carte style={{position: 'absolute', right: 0, top: 170, width: 560, height: 430, ...entre(f, 26, 20, 18), transform: `${entre(f, 26, 20, 18).transform} rotate(2.5deg)`}}>
        <Pastille fond={C.rose}>Version choisie</Pastille>
        {[0.7, 0.88, 0.6].map((w, i) => (
          <div key={i} style={{height: 18, width: `${w * 100}%`, background: i === 1 ? C.rose : C.trait, borderRadius: 9, marginTop: i ? 26 : 46}} />
        ))}
      </Carte>
    </div>
  );
};

const TACHES = ['Préparer les petits-déjeuners', 'Déposer les filles à l’école', 'Répondre aux mails'];
const S2: React.FC = () => {
  const {f, fin} = useF();
  const o = sortie(f, fin, 9);
  return (
    <div style={{position: 'absolute', top: CONTENU + 40, left: X, right: X, opacity: o}}>
      <Carte style={entre(f, 10, 18)}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: '0.2em', color: C.doux, textTransform: 'uppercase', marginBottom: 30}}>Ma to-do</div>
        {TACHES.map((tache, i) => {
          const d = 24 + i * 16;
          const p = prog(f, d + 8, 8);
          return (
            <div key={tache} style={{display: 'flex', alignItems: 'center', gap: 26, padding: '20px 0', borderTop: i ? `1.5px solid ${C.trait}` : 'none', ...entre(f, d, 14, 12)}}>
              <Coche p={p} />
              <span style={{fontFamily: SANS, fontWeight: 600, fontSize: 40, color: C.encre, opacity: 1 - p * 0.45, textDecoration: p > 0.6 ? 'line-through' : 'none', textDecorationColor: C.doux}}>{tache}</span>
            </div>
          );
        })}
        <div style={{display: 'flex', alignItems: 'center', gap: 26, padding: '20px 0 4px', borderTop: `1.5px solid ${C.trait}`, ...entre(f, 92, 14, 14)}}>
          <Coche p={0} />
          <Pastille fond={C.gris} taille={24} couleur={C.doux} style={{letterSpacing: '0.05em', textTransform: 'none', fontSize: 30}}>et moi ?</Pastille>
        </div>
      </Carte>
    </div>
  );
};

const S3: React.FC = () => {
  const {f, fin} = useF();
  const o = sortie(f, fin, 9);
  return (
    <div style={{position: 'absolute', top: CONTENU + 30, left: X, right: X, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24, opacity: o}}>
      {Array.from({length: 6}).map((_, i) => (
        <Carte key={i} style={{padding: '26px 22px', height: 330, display: 'flex', flexDirection: 'column', gap: 18, ...entre(f, 8 + i * 7, 16, 14)}}>
          {[0.9, 0.7, 0.8, 0.55].map((w, k) => (
            <div key={k} style={{display: 'flex', gap: 10, alignItems: 'center'}}>
              <div style={{width: 18, height: 18, borderRadius: '50%', background: C.gris, flex: 'none'}} />
              <div style={{height: 11, width: `${w * 100}%`, background: C.gris, borderRadius: 6}} />
            </div>
          ))}
          <div style={{marginTop: 'auto'}}>
            <Pastille fond={C.gris} taille={15} couleur={C.doux}>même journée</Pastille>
          </div>
        </Carte>
      ))}
    </div>
  );
};

const S4: React.FC = () => {
  const {f, fin} = useF();
  const o = sortie(f, fin, 9);
  return (
    <div style={{position: 'absolute', top: CONTENU + 20, left: X, right: X, opacity: o}}>
      {[1, 2, 3, 4].map((n, i) => (
        <div key={n} style={{display: 'flex', alignItems: 'center', gap: 34, height: 150, borderBottom: `1.5px solid ${C.trait}`, ...entre(f, 10 + i * 8, 16, 14)}}>
          <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 130, color: C.terra, width: 80, lineHeight: 1}}>{n}</span>
          <div style={{flex: 1, height: 14, borderRadius: 7, background: C.gris, opacity: 0.8}} />
          <span style={{fontFamily: SERIF, fontWeight: 500, fontSize: 70, color: C.doux}}>?</span>
        </div>
      ))}
    </div>
  );
};

// Scènes 5 à 9 : une seule carte « Ma version » qui se construit
const ETAPES = [
  {id: 5, fond: C.rose, tag: '1 · Ressenti'},
  {id: 6, fond: C.sauge, tag: '2 · Besoin'},
  {id: 7, fond: C.beurre, tag: '3 · Petit pas'},
  {id: 8, fond: C.lilas, tag: '4 · La question'},
];
const Methode: React.FC = () => {
  const f = useCurrentFrame(); // 0 = début scène 5 (14 s)
  const debut = SCENES.find((s) => s.id === 5)!.start;
  const abs = (id: number) => (SCENES.find((s) => s.id === id)!.start - debut) * FPS;
  const fin = (SCENES.find((s) => s.id === 9)!.end - debut) * FPS;
  const actif = [...ETAPES].reverse().find((e) => f >= abs(e.id))?.id ?? 5;
  const final = f >= abs(9);
  const empiles = ETAPES.filter((e) => (final ? true : e.id < actif));
  const o = sortie(f, fin, 9);

  const corps = (id: number) => {
    const d = abs(id);
    const l = f - d;
    if (id === 5) {
      const txt = '« Ce matin, je me sens… »';
      return <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 64, color: C.encre, lineHeight: 1.15, minHeight: 150}}>{tape(txt, l, 18, 20)}{l < 18 + 30 * 1.6 && Math.floor(l / 8) % 2 === 0 ? <Curseur /> : null}</div>;
    }
    if (id === 6) {
      return (
        <div style={{display: 'flex', gap: 18, flexWrap: 'wrap'}}>
          {['calme', 'mouvement', 'lien'].map((m, i) => {
            const choisi = m === 'calme' && l > 80;
            return (
              <span key={m} style={{fontFamily: SANS, fontWeight: 700, fontSize: 38, padding: '18px 34px', borderRadius: 999, border: `2px solid ${choisi ? C.terra : C.trait}`, background: choisi ? C.sauge : 'transparent', color: C.encre, ...entre(l, 18 + i * 9, 14, 14)}}>{m}</span>
            );
          })}
        </div>
      );
    }
    if (id === 7) {
      const p = interpolate(l, [22, 70], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.33, 0, 0.2, 1)});
      const min = Math.max(1, Math.round(p * 10));
      const pos = 0.06 + p * 0.27; // 10 min sur une échelle de 30
      return (
        <div style={entre(l, 12, 14, 14)}>
          <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: SANS, fontWeight: 700, fontSize: 30, color: C.doux, marginBottom: 34}}>
            <span>Temps</span>
            <span style={{color: C.terra, fontWeight: 800, fontSize: 40}}>{min} min</span>
          </div>
          <div style={{position: 'relative', height: 12, borderRadius: 6, background: C.gris}}>
            <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pos * 100}%`, background: C.terra, borderRadius: 6}} />
            <div style={{position: 'absolute', left: `${pos * 100}%`, top: '50%', width: 44, height: 44, marginLeft: -22, marginTop: -22, borderRadius: '50%', background: C.carte, border: `3px solid ${C.terra}`, boxShadow: '0 4px 12px rgba(70,48,36,0.15)'}} />
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: SANS, fontWeight: 600, fontSize: 24, color: C.doux, marginTop: 22}}>
            <span>0</span><span>10</span><span>20</span><span>30 min</span>
          </div>
        </div>
      );
    }
    if (id === 8) {
      const txt = '« Qu’est-ce que la version de moi que j’aime ferait, là, maintenant ? »';
      return <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 58, color: C.encre, lineHeight: 1.16, minHeight: 280}}>{tape(txt, l, 14, 26)}{Math.floor(l / 8) % 2 === 0 && l < 130 ? <Curseur /> : null}</div>;
    }
    return null;
  };

  return (
    <div style={{position: 'absolute', top: CONTENU + 20, left: X, right: X}}>
      <Carte style={{...entre(f, 6, 18), minHeight: 620, position: 'relative'}}>
       <div style={{opacity: o}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 30}}>
          <span style={{fontFamily: SERIF, fontWeight: 600, fontSize: 52, color: C.encre}}>Ma version</span>
          {final && (
            <span style={entre(f - abs(9), 30, 12, 14)}>
              <Pastille fond={C.vert} couleur={C.vertTexte} taille={24} style={{letterSpacing: '0.04em', textTransform: 'none', fontSize: 30}}>✓ ta version</Pastille>
            </span>
          )}
        </div>
        {/* étiquettes déjà vues, réduites et empilées */}
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: final ? 22 : 12, marginBottom: empiles.length && !final ? 34 : 0}}>
          {empiles.map((e, i) => {
            const quand = final ? abs(9) + i * 6 : abs(e.id + 1);
            return (
              <span key={e.id} style={entre(f, quand + 2, 14, 14)}>
                <Pastille fond={e.fond} taille={final ? 26 : 17}>{e.tag}</Pastille>
              </span>
            );
          })}
        </div>
        {!final &&
          ETAPES.filter((e) => e.id === actif).map((e) => (
            <div key={e.id}>
              <div style={{...entre(f, abs(e.id) + 4, 16, 16), marginBottom: 34}}>
                <Pastille fond={e.fond} taille={26}>{e.tag}</Pastille>
              </div>
              {corps(e.id)}
            </div>
          ))}
       </div>
      </Carte>
    </div>
  );
};

const S10: React.FC = () => {
  const {f, fin} = useF();
  const o = sortie(f, fin, 9);
  const aClip = getStaticFiles().some((x) => x.name === 'clip.mp4');
  return (
    <div style={{position: 'absolute', top: CONTENU - 20, left: X, right: X, height: 820, opacity: o}}>
      {(() => {
        const m = useCurrentFrame();
        const p = prog(m, 0, 22);
        const v = prog(m, 8, 16);
        const lerp = (a: number, b: number) => a + (b - a) * p;
        return (
          <div style={{position: 'absolute', left: lerp(0, 430), top: lerp(40, 0), width: lerp(900, 470), height: lerp(620, 800), borderRadius: lerp(24, 32), overflow: 'hidden', background: C.carte, boxShadow: '0 14px 40px rgba(70,48,36,0.10), 0 2px 6px rgba(70,48,36,0.05)'}}>
            {aClip ? (
              <OffthreadVideo src={staticFile('clip.mp4')} trimBefore={Math.round(CLIP_DEBUT * FPS)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.32 + (1 - v) * 0.06})`, transformOrigin: '42% 68%', opacity: v}} />
            ) : (
              <div style={{height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 28, color: C.doux, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: v}}>ton clip ici</div>
            )}
          </div>
        );
      })()}
      <Carte style={{position: 'absolute', left: 0, top: 400, width: 400, padding: '32px 30px', ...entre(f, 24, 18, 16)}}>
        <Pastille fond={C.rose} taille={17}>Moi</Pastille>
        <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 46, lineHeight: 1.1, color: C.encre, marginTop: 22}}>
          Maman de trois filles, <span style={{fontStyle: 'italic', fontWeight: 500, color: C.terra}}>ex-banquière qui a choisi sa voie</span>
        </div>
      </Carte>
    </div>
  );
};

const S11: React.FC = () => {
  const f = useCurrentFrame();
  const mot = tape('VERSION', f, 27, 14);
  const envoye = f > 46;
  return (
    <div style={{position: 'absolute', top: CONTENU + 80, left: X, right: X}}>
      <Carte style={{padding: '30px 34px', ...entre(f, 6, 18)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
          <div style={{width: 64, height: 64, borderRadius: '50%', background: C.rose, flex: 'none'}} />
          <div style={{flex: 1, border: `2px solid ${envoye ? C.trait : C.terra}`, borderRadius: 999, padding: '18px 28px', fontFamily: SANS, fontWeight: 800, fontSize: 42, letterSpacing: '0.12em', color: C.terra, minHeight: 50}}>
            {mot || <span style={{color: C.doux, fontWeight: 600, letterSpacing: 0, fontSize: 34}}>Ajoute un commentaire…</span>}
            {!envoye && Math.floor(f / 8) % 2 === 0 ? <Curseur /> : null}
          </div>
        </div>
      </Carte>
      <div style={{display: 'flex', gap: 22, marginTop: 34, marginLeft: 60, ...entre(f, 54, 16, 16)}}>
        <div style={{width: 64, height: 64, borderRadius: '50%', background: C.carte, border: `1.5px solid ${C.trait}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>
          <Soleil taille={34} />
        </div>
        <Carte style={{padding: '24px 30px', borderRadius: 24}}>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 24, color: C.doux, letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 8}}>version_manue</div>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 38, color: C.encre, lineHeight: 1.25}}>Je t’envoie mes 4 questions en DM.</div>
        </Carte>
      </div>
    </div>
  );
};

// ---------- Sous-titres mot par mot ----------
const SousTitres: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const s = sceneAt(t);
  const tous = motsDe(s);
  const bloc = Math.max(0, ...tous.filter((m) => m.t <= t + 0.05).map((m) => m.bloc));
  const mots = tous.filter((m) => m.bloc === bloc);
  const o = s.id === 11 ? 1 : interpolate(t, [s.end - 0.3, s.end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 1470, left: 80, right: 80, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 58, lineHeight: 1.28, color: C.encre, opacity: o, textWrap: 'balance'} as React.CSSProperties}>
      {mots.map((m, i) => {
        const p = prog(f, m.t * FPS, 5);
        return (
          <span key={i} style={{display: 'inline-block', marginRight: '0.26em', opacity: p, transform: `translateY(${(1 - p) * 12}px)`}}>
            {m.cle ? (() => {
              const [, coeur, ponct] = m.texte.match(/^(.*?)([.,…:;!?»]*)$/u)!;
              return (<><span style={{color: C.terra}}>{coeur}</span>{ponct}</>);
            })() : m.texte}
          </span>
        );
      })}
    </div>
  );
};

const CONTENUS: Record<number, React.FC> = {1: S1, 2: S2, 3: S3, 4: S4, 10: S10, 11: S11};

export const Reel: React.FC = () => {
  const s5 = SCENES.find((s) => s.id === 5)!;
  const s9 = SCENES.find((s) => s.id === 9)!;
  const aVoix = getStaticFiles().some((x) => x.name === 'voix.m4a');
  return (
    <AbsoluteFill style={{background: C.papier}}>
      <Fond />
      <Entete />
      {SCENES.map((s) => {
        const Contenu = CONTENUS[s.id];
        return (
          <Sequence key={s.id} from={Math.round(s.start * FPS)} durationInFrames={Math.round((s.end - s.start) * FPS)} layout="none">
            <SceneCtx.Provider value={{k: Math.max(1, s.prevu / (s.end - s.start)), fin: Math.round((s.end - s.start) * FPS)}}>
              <Titre s={s} />
              {Contenu && <Contenu />}
            </SceneCtx.Provider>
          </Sequence>
        );
      })}
      <Sequence from={Math.round(s5.start * FPS)} durationInFrames={Math.round((s9.end - s5.start) * FPS)} layout="none">
        <Methode />
      </Sequence>
      <SousTitres />
      {aVoix && <AudioVoix />}
    </AbsoluteFill>
  );
};

// La voix off s'efface pendant la scène 10, où l'on entend le clip face caméra.
const AudioVoix: React.FC = () => {
  const s10 = SCENES.find((s) => s.id === 10)!;
  const a = Math.round(s10.start * FPS);
  const b = Math.round(s10.end * FPS);
  return (
    <>
      <Sequence durationInFrames={a} layout="none">
        <Audio src={staticFile('voix.m4a')} />
      </Sequence>
      <Sequence from={b} layout="none">
        <Audio src={staticFile('voix.m4a')} trimBefore={Math.round(VOIX_REPRISE * FPS)} />
      </Sequence>
    </>
  );
};
