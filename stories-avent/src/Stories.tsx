import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {TEXTE, TITRE} from './polices';

// Charte version_manue
const C = {soleil: '#E8B464', vieuxRose: '#955A59', chocolat: '#6C392D', rose: '#EEC7C4', sauge: '#D5E4CF', creme: '#F6F3EF'};

export const DUREE_EXERCICE = 8 * 30;
export const DUREE_SAIS_TU = 9 * 30;

const doux = Easing.bezier(0.22, 1, 0.36, 1);
const prog = (f: number, debut: number, duree = 18) =>
  interpolate(f, [debut, debut + duree], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: doux});

// Élément qui apparaît en fondu en montant légèrement
const Monte: React.FC<{debut: number; style?: React.CSSProperties; dy?: number; children: React.ReactNode}> = ({debut, style, dy = 18, children}) => {
  const f = useCurrentFrame();
  const p = prog(f, debut);
  return <div style={{position: 'absolute', opacity: p, transform: `translateY(${(1 - p) * dy}px)`, ...style}}>{children}</div>;
};

// Étiquette en capitales dont l'espacement se resserre en apparaissant
const Etiquette: React.FC<{debut: number; texte: string; style: React.CSSProperties}> = ({debut, texte, style}) => {
  const f = useCurrentFrame();
  const p = prog(f, debut, 22);
  return (
    <div style={{position: 'absolute', fontFamily: TEXTE, fontWeight: 800, fontSize: 34, color: C.vieuxRose, letterSpacing: `${0.3 - 0.14 * p}em`, opacity: p, whiteSpace: 'nowrap', ...style}}>
      {texte}
    </div>
  );
};

// Phrase qui s'écrit mot par mot
const Phrase: React.FC<{debut: number; texte: string; pas: number; style: React.CSSProperties}> = ({debut, texte, pas, style}) => {
  const f = useCurrentFrame();
  const mots = texte.split(' ');
  return (
    <div style={{position: 'absolute', fontFamily: TITRE, fontWeight: 600, color: C.chocolat, ...style}}>
      {mots.map((m, i) => {
        const p = prog(f, debut + i * pas, 14);
        return (
          <React.Fragment key={i}>
            <span style={{display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 22}px)`, filter: `blur(${(1 - p) * 4}px)`}}>{m}</span>
            {i < mots.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// Pastille soleil avec le numéro du jour : arrive avec un petit rebond, puis flotte doucement
const Jour: React.FC<{debut: number; x: number; y: number; d: number; taille: number}> = ({debut, x, y, d, taille}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - debut, fps, config: {damping: 13, stiffness: 120, mass: 0.8}});
  const n = prog(f, debut + 8, 16);
  const flotte = Math.sin((f - debut) / 26) * 4 * prog(f, debut + 20, 30);
  return (
    <div style={{position: 'absolute', left: x, top: y + flotte, width: d, height: d, borderRadius: '50%', background: C.soleil, transform: `scale(${s})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <span style={{fontFamily: TITRE, fontWeight: 900, fontSize: taille, color: C.chocolat, lineHeight: 1, opacity: n, transform: `translateY(${(1 - n) * 14 + taille * 0.02}px)`}}>8</span>
    </div>
  );
};

// Grand cercle décoratif qui glisse depuis le coin, puis respire très lentement
const Cercle: React.FC<{cx: number; cy: number; r: number; couleur: string}> = ({cx, cy, r, couleur}) => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 30);
  const respire = 1 + Math.sin(f / 40) * 0.015 * prog(f, 30, 30);
  return (
    <div style={{position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: couleur, opacity: p, transform: `translate(${(1 - p) * 160}px, ${(1 - p) * -160}px) scale(${(0.7 + 0.3 * p) * respire})`}} />
  );
};

// Logo rond (le fichier contient un carré vieux rose autour du cercle : on ne garde que le cercle)
const Logo: React.FC<{debut: number}> = ({debut}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - debut, fps, config: {damping: 14, stiffness: 110}});
  const d = 122, img = (d * 1080) / 894;
  return (
    <div style={{position: 'absolute', left: 923 - d / 2, top: 1763 - d / 2, width: d, height: d, borderRadius: '50%', overflow: 'hidden', transform: `scale(${s}) rotate(${(1 - s) * -25}deg)`}}>
      <Img src={staticFile('logo.svg')} style={{width: img, height: img, marginLeft: (d - img) / 2, marginTop: (d - img) / 2}} />
    </div>
  );
};

const Pied: React.FC<{debut: number}> = ({debut}) => (
  <>
    <Monte debut={debut} style={{left: 96, top: 1722, fontFamily: TEXTE, fontSize: 30, color: C.chocolat}}>24 jours pour remettre du TOI dans ta vie</Monte>
    <Monte debut={debut + 5} style={{left: 96, top: 1767, fontFamily: TEXTE, fontWeight: 800, fontSize: 30, color: C.chocolat}}>@version_manue</Monte>
    <Logo debut={debut + 8} />
  </>
);

export const Story8Exercice: React.FC = () => (
  <AbsoluteFill style={{background: C.sauge, overflow: 'hidden'}}>
    <Cercle cx={970} cy={108} r={312} couleur={C.rose} />
    <Etiquette debut={6} texte="CALENDRIER DE L'AVENT" style={{left: 96, top: 150}} />
    <Jour debut={14} x={96} y={230} d={260} taille={150} />
    <Monte debut={30} style={{left: 96, top: 532, fontFamily: TEXTE, fontSize: 30, color: C.chocolat}}>Mar. 8 décembre</Monte>
    <Etiquette debut={42} texte="MINI-EXERCICE" style={{left: 96, top: 762}} />
    <Phrase debut={54} pas={4} texte="La prochaine fois que tu repousses, note ce que tu ressens juste avant." style={{left: 96, top: 836, width: 880, fontSize: 80, lineHeight: '87px'}} />
    <Pied debut={128} />
  </AbsoluteFill>
);

// Carte sauge qui monte et s'ouvre
const Carte: React.FC<{debut: number; children: React.ReactNode}> = ({debut, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - debut, fps, config: {damping: 18, stiffness: 90}});
  return (
    <div style={{position: 'absolute', left: 72, top: 440, width: 935, height: 665, borderRadius: 50, background: C.sauge, opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * 90}px) scale(${0.94 + 0.06 * s})`}}>
      {children}
    </div>
  );
};

export const Story8SaisTu: React.FC = () => (
  <AbsoluteFill style={{background: C.creme, overflow: 'hidden'}}>
    <Cercle cx={1002} cy={78} r={302} couleur={C.sauge} />
    <Jour debut={8} x={96} y={150} d={140} taille={80} />
    <Etiquette debut={14} texte="POUR ALLER PLUS LOIN" style={{left: 268, top: 175}} />
    <Monte debut={22} style={{left: 268, top: 226, fontFamily: TEXTE, fontSize: 30, color: C.chocolat}}>Calendrier de l'Avent</Monte>
    <Carte debut={30}>
      <Etiquette debut={46} texte="LE SAIS-TU ?" style={{left: 73, top: 85}} />
      <Phrase debut={56} pas={4} texte="Mettre un mot sur ce qu'on ressent apaise la réaction du cerveau à l'émotion." style={{left: 73, top: 162, width: 760, fontSize: 70, lineHeight: '87px'}} />
      <Monte debut={124} style={{left: 73, top: 545, fontFamily: TEXTE, fontSize: 30, color: C.chocolat}}>Lieberman et al., 2007</Monte>
    </Carte>
    <Pied debut={134} />
  </AbsoluteFill>
);
