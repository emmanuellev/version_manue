/* QG version_manue · Tableau de bord des montages
   Modèles de reels, carrousels, photos et stories, prêts à personnaliser.
   Tout se fabrique dans le navigateur : les photos et clips de Manue ne quittent pas son appareil.
   Les montages de la semaine viennent de la veille du dimanche (champ « montages » du document veille). */
(function () {
  'use strict';
  const W = 1080;
  // Couleurs de la charte version_manue : chocolat (texte), vieux rose (titres forts, rubriques), soleil (surlignage), crème, lin, pastels
  const C = {papier: '#F6F3EF', carte: '#EBD9C9', encre: '#6C392D', terra: '#955A59', doux: '#7A5A4F', trait: '#E3CDBC', gris: '#EBD9C9', rose: '#EEC7C4', peche: '#F6D2C4', ciel: '#CFDFE8', sauge: '#D5E4CF', beurre: '#F5EBB5', lilas: '#E8CFE6', creme: '#F6F3EF', vert: '#CFE6C8', vertTexte: '#3E7139', soleil: '#E8B464'};
  const SERIF = '"Cormorant Garamond", Georgia, serif';
  const SANS = 'Nunito, "Nunito Sans", system-ui, sans-serif';
  const PASTELS = [C.rose, C.sauge, C.beurre, C.lilas, C.peche, C.ciel];
  const ORD = ['La première :', 'La deuxième :', 'La troisième :', 'La quatrième :', 'La cinquième :', 'La sixième :'];

  // ---------- Aides de dessin ----------
  const ease = (p) => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);
  const ap = (t, t0, d = 0.5) => ease((t - t0) / d);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  let grainPat = null;
  function grain(g) {
    if (!grainPat) {
      const n = document.createElement('canvas'); n.width = n.height = 256; const ng = n.getContext('2d'); const id = ng.createImageData(256, 256);
      let s = 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 20; }
      ng.putImageData(id, 0, 0); grainPat = g.createPattern(n, 'repeat');
    }
    g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.55; g.fillStyle = grainPat; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
  }
  function papier(g, t = 0) {
    const H = g.canvas.height; g.fillStyle = C.papier; g.fillRect(0, 0, W, H);
    const hx = 540 + Math.sin(t * 0.35) * 260, hy = H * 0.45 + Math.cos(t * 0.27) * H * 0.18;
    let gr = g.createRadialGradient(hx, hy, 0, hx, hy, 700); gr.addColorStop(0, 'rgba(238,199,196,.55)'); gr.addColorStop(0.45, 'rgba(246,210,196,.25)'); gr.addColorStop(1, 'rgba(246,243,239,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    gr = g.createRadialGradient(W - hx, H - hy, 0, W - hx, H - hy, 420); gr.addColorStop(0, 'rgba(245,235,181,.55)'); gr.addColorStop(1, 'rgba(246,243,239,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    grain(g);
  }
  function soleil(g, x, y, s, col = C.soleil, lw = 0.07) {
    g.save(); g.translate(x, y); g.strokeStyle = col; g.lineWidth = s * lw * 2; g.lineCap = 'round';
    g.beginPath(); g.arc(0, 0, s * 0.33, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * s * 0.58, Math.sin(a) * s * 0.58); g.lineTo(Math.cos(a) * s * 0.85, Math.sin(a) * s * 0.85); g.stroke(); }
    g.restore();
  }
  function marque(g, y, col = C.encre) {
    g.save(); g.font = `700 24px ${SANS}`; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
    if ('letterSpacing' in g) g.letterSpacing = '8px';
    const txt = 'VERSION MANUE', w = g.measureText(txt).width;
    const x0 = W / 2 + 22 - w / 2; g.fillText(txt, W / 2 + 22, y);
    g.globalAlpha = 0.5; g.fillRect(x0 - 128, y - 1, 64, 1.5); g.fillRect(x0 + w + 16, y - 1, 64, 1.5); g.globalAlpha = 1;
    soleil(g, x0 - 30, y, 24);
    g.restore();
  }
  function progres(g, y, n, rempli) {
    const w = 420, gap = 10, sw = (w - gap * (n - 1)) / n, x0 = W / 2 - w / 2;
    for (let i = 0; i < n; i++) { rr(g, x0 + i * (sw + gap), y, sw, 5, 2.5); g.fillStyle = C.trait; g.fill(); const p = clamp(rempli - i, 0, 1); if (p > 0) { rr(g, x0 + i * (sw + gap), y, sw * p, 5, 2.5); g.fillStyle = C.soleil; g.fill(); } }
  }
  function ombre(g, f) { g.save(); g.shadowColor = 'rgba(108,57,45,.08)'; g.shadowBlur = 36; g.shadowOffsetY = 10; f(); g.restore(); }
  function carte(g, x, y, w, h, r = 32, fond = C.carte) { ombre(g, () => { rr(g, x, y, w, h, r); g.fillStyle = fond; g.fill(); }); }
  function pastille(g, txt, x, y, fond, taille = 22, col = C.encre, maj = true) {
    g.save(); g.font = `800 ${taille}px ${SANS}`; if ('letterSpacing' in g) g.letterSpacing = maj ? `${taille * 0.16}px` : '0px';
    const t = maj ? txt.toUpperCase() : txt, w = g.measureText(t).width + taille * 1.9, h = taille * 2;
    rr(g, x, y, w, h, h / 2); g.fillStyle = fond; g.fill(); g.fillStyle = col; g.textBaseline = 'middle'; g.fillText(t, x + taille * 0.95, y + h / 2 + 1); g.restore(); return w;
  }
  // texte riche : *mot* surligné en soleil (charte) ; renvoie la hauteur utilisée
  function mots(txt) {
    const out = []; let acc = false;
    String(txt || '').replace(/'/g, '’').replace(/«\s*/g, '« ').replace(/\s*([»?!:;])/g, ' $1').split('\n').forEach((ligne, li) => {
      if (li) out.push({br: true});
      ligne.split(/[ \t]+/).filter(Boolean).forEach((w) => { const segs = []; w.split(/(\*)/).forEach((s) => { if (s === '*') acc = !acc; else if (s) segs.push({t: s, acc}); }); if (segs.length) out.push({segs}); });
    });
    return out;
  }
  function couper(g, ws, maxW) {
    const sp = g.measureText(' ').width, lignes = [[]]; let lw = 0;
    for (const m of ws) {
      if (m.br) { lignes.push([]); lw = 0; continue; }
      m.segs.forEach((z) => (z.w = g.measureText(z.t).width)); const w = m.segs.reduce((a, z) => a + z.w, 0), cur = lignes[lignes.length - 1];
      if (cur.length && lw + sp + w > maxW) { lignes.push([{...m, w}]); lw = w; } else { cur.push({...m, w}); lw += (cur.length > 1 ? sp : 0) + w; }
    }
    return {lignes, sp};
  }
  function texte(g, txt, o) {
    // o : x, y (haut), w, taille, police ('serif'|'serifI'|'sans'), col, acc, align, lh, maxH, min, visible (0..1 : proportion de caractères)
    const police = (s) => o.police === 'sans' ? `800 ${s}px ${SANS}` : o.police === 'serifI' ? `italic 500 ${s}px ${SERIF}` : `600 ${s}px ${SERIF}`;
    let s = o.taille, L; const ws = mots(txt), lh = o.lh || 1.18;
    for (; ; s -= 3) { g.font = police(s); L = couper(g, ws, o.w); if (!o.maxH || L.lignes.length * s * lh <= o.maxH || s <= (o.min || 28)) break; }
    g.textBaseline = 'alphabetic';
    let reste = o.visible == null ? Infinity : Math.floor(o.visible * String(txt).replace(/\*/g, '').length);
    L.lignes.forEach((ligne, k) => {
      const lw = ligne.reduce((a, m, j) => a + m.w + (j ? L.sp : 0), 0);
      let x = o.align === 'left' ? o.x : o.align === 'right' ? o.x + o.w - lw : o.x + (o.w - lw) / 2;
      const y = o.y + k * s * lh + s * 0.92;
      ligne.forEach((m, j) => { m.segs.forEach((z, zi) => { if (reste <= 0) return; const t = reste < z.t.length ? z.t.slice(0, reste) : z.t; reste -= z.t.length;
        if (z.acc && o.acc == null) { // surlignage soleil, coins arrondis, prolongé sur l'espace si le mot suivant l'est aussi
          const tw = t === z.t ? z.w : g.measureText(t).width, suiv = t === z.t && zi === m.segs.length - 1 && ligne[j + 1] && ligne[j + 1].segs[0].acc && reste > 1, pad = s * 0.1;
          g.fillStyle = o.surl || C.soleil; rr(g, x - pad, y - s * 0.8, tw + 2 * pad + (suiv ? L.sp - 2 * pad : 0), s * 1.02, s * 0.18); g.fill(); g.fillStyle = o.surlTexte || C.encre;
        } else g.fillStyle = z.acc ? o.acc : (o.col || C.encre);
        g.fillText(t, x, y); x += z.w; }); reste -= 1; x += L.sp; });
    });
    return L.lignes.length * s * lh;
  }
  function couverture(g, src, x, y, w, h, zoom = 1, fx = 0.5, fy = 0.45) {
    const sw = src.videoWidth || src.naturalWidth || src.width, sh = src.videoHeight || src.naturalHeight || src.height;
    if (!sw || !sh) return false;
    const sc = Math.max(w / sw, h / sh) * zoom, dw = sw * sc, dh = sh * sc;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(src, x + (w - dw) * fx, y + (h - dh) * fy, dw, dh); g.restore(); return true;
  }
  function vide(g, x, y, w, h, label) {
    const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, '#EBD9C9'); gr.addColorStop(1, '#F6D2C4'); g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.save(); g.fillStyle = C.doux; g.font = `700 ${Math.max(18, Math.min(34, w / 14))}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; if ('letterSpacing' in g) g.letterSpacing = '4px'; g.fillText(label.toUpperCase(), x + w / 2, y + h / 2); g.restore();
  }
  function media(g, m, x, y, w, h, label, zoom = 1, fy = 0.45) { if (!m || !couverture(g, m.el, x, y, w, h, zoom, 0.5, fy)) vide(g, x, y, w, h, label); }
  const lignes = (v) => (Array.isArray(v) ? v : String(v || '').split('\n')).map((s) => String(s).trim()).filter(Boolean);

  // ---------- Modèles ----------
  // champs : k, label, type 'text'|'lignes', aide ; slots : k, label, kind 'video'|'image'|'images'|'audio'|'visuel' (image ou vidéo), requis
  const MODELES = {
    'reel-face-cam': {
      nom: 'Reel face caméra + titre magazine', format: 'reel', temps: 15, icone: 'Reel',
      besoins: ['1 clip face caméra (15 à 60 s)'],
      champs: [{k: 'titre1', label: 'Titre, ligne 1', type: 'text'}, {k: 'titre2', label: 'Titre, ligne 2 (italique terracotta)', type: 'text'}, {k: 'textes', label: 'Textes à l’écran, un par ligne (ils défilent sur la durée)', type: 'lignes', aide: 'Entoure un mot d’*étoiles* pour le colorer.'}],
      slots: [{k: 'clip', label: 'Ton clip face caméra', kind: 'video', requis: true}],
      plan(d, m) {
        const clip = m.clip, dur = clip ? Math.max(2, clip.fin - clip.debut) : 12, tx = lignes(d.textes);
        return {dur, videos: clip ? [{m: clip, a: 0, b: dur, off: clip.debut, son: true}] : [], draw(g, t) {
          if (!clip || !couverture(g, clip.el, 0, 0, W, 1920, 1.02)) vide(g, 0, 0, W, 1920, 'ton clip face caméra');
          const gr = g.createLinearGradient(0, 380, 0, 560); gr.addColorStop(0, 'rgba(246,243,239,.94)'); gr.addColorStop(1, 'rgba(246,243,239,0)');
          g.fillStyle = 'rgba(246,243,239,.94)'; g.fillRect(0, 0, W, 380); g.fillStyle = gr; g.fillRect(0, 380, W, 180);
          marque(g, 118);
          g.save(); g.globalAlpha = ap(t, 0.1); g.translate(0, (1 - ap(t, 0.1)) * 16); texte(g, d.titre1, {x: 90, y: 168, w: 900, taille: 92, police: 'serif', align: 'left', maxH: 100}); g.restore();
          g.save(); g.globalAlpha = ap(t, 0.3); g.translate(0, (1 - ap(t, 0.3)) * 16); texte(g, d.titre2, {x: 90, y: 262, w: 900, taille: 100, police: 'serifI', col: C.terra, align: 'left', maxH: 110}); g.restore();
          if (tx.length) {
            const debut = Math.min(1.2, dur * 0.1), seg = (dur - debut) / tx.length, i = clamp(Math.floor((t - debut) / seg), -1, tx.length - 1);
            if (i >= 0) { const p = ap(t, debut + i * seg, 0.35); g.save(); g.globalAlpha = p; g.translate(0, (1 - p) * 14); bulle(g, tx[i], 1330); g.restore(); }
          }
        }};
      },
    },
    'reel-methode': {
      nom: 'Reel méthode en étapes (sans te montrer)', format: 'reel', temps: 10, icone: 'Reel',
      besoins: ['Ta voix off (mémo vocal), facultative'],
      champs: [{k: 'accroche1', label: 'Accroche, ligne 1', type: 'text'}, {k: 'accroche2', label: 'Accroche, ligne 2 (italique terracotta)', type: 'text'}, {k: 'etapes', label: 'Étapes, une par ligne : « Titre : explication »', type: 'lignes'}, {k: 'mot', label: 'Mot à commenter', type: 'text'}, {k: 'reponse', label: 'Ce que tu envoies en DM', type: 'text'}],
      slots: [{k: 'voix', label: 'Ta voix off (mp3, m4a, wav)', kind: 'audio'}],
      plan(d, m) {
        const et = lignes(d.etapes).map((l) => { const i = l.indexOf(':'); return i > 0 ? {t: l.slice(0, i).trim(), x: l.slice(i + 1).trim()} : {t: l, x: ''}; });
        const n = Math.max(1, et.length), voix = m.voix;
        const dur = voix ? Math.max(6, voix.fin - voix.debut) : 3 + 3.8 * n + 3.6;
        const h = voix ? dur * 0.14 : 3, c = voix ? dur * 0.16 : 3.6, pe = (dur - h - c) / n;
        return {dur, audios: voix ? [{m: voix, a: 0, b: dur, off: voix.debut}] : [], draw(g, t) {
          papier(g, t); progres(g, 112, n, t < h ? 0 : (t - h) / pe); marque(g, 160);
          if (t < h) {
            titre2(g, d.accroche1, d.accroche2, t, h);
            et.forEach((e, i) => { const p = ap(t, 0.5 + i * 0.22, 0.45); g.save(); g.globalAlpha = p * (1 - ap(t, h - 0.3, 0.3)); g.translate(0, (1 - p) * 16);
              const y = 650 + i * 150; g.font = `italic 500 120px ${SERIF}`; g.fillStyle = C.terra; g.fillText(String(i + 1), 90, y + 100); rr(g, 210, y + 62, 640, 14, 7); g.fillStyle = C.gris; g.fill(); g.font = `500 70px ${SERIF}`; g.fillStyle = C.doux; g.fillText('?', 940, y + 96); g.fillStyle = C.trait; g.fillRect(90, y + 140, 900, 1.5); g.restore(); });
          } else if (t < dur - c) {
            const i = Math.min(n - 1, Math.floor((t - h) / pe)), lt = t - h - i * pe, e = et[i] || {t: '', x: ''};
            titre2(g, ORD[i] || `Étape ${i + 1} :`, e.t, lt, pe);
            carte(g, 90, 640, 900, 640);
            for (let k = 0; k < i; k++) pastille(g, `${k + 1} · ${et[k].t}`, 130, 680 + k * 56, PASTELS[k % 4], 17);
            const y0 = 690 + i * 56 + (i ? 20 : 0), pp = ap(lt, 0.15, 0.4);
            g.save(); g.globalAlpha = pp; g.translate(0, (1 - pp) * 14); pastille(g, `${i + 1} · ${e.t}`, 130, y0, PASTELS[i % 4], 26); g.restore();
            if (e.x) texte(g, '« ' + e.x + ' »', {x: 130, y: y0 + 90, w: 820, taille: 60, police: 'serifI', align: 'left', maxH: 1240 - y0 - 110, visible: clamp((lt - 0.5) / Math.max(0.8, pe * 0.55), 0, 1)});
          } else {
            commente(g, t - (dur - c), d.mot || 'VERSION', d.reponse || 'Je t’envoie tout en DM.');
          }
        }};
      },
    },
    'reel-photos': {
      nom: 'Reel photos + une phrase sur chacune', format: 'reel', temps: 15, icone: 'Reel',
      besoins: ['3 à 8 photos', 'Ta voix off ou une musique, facultative'],
      champs: [{k: 'titre1', label: 'Titre, ligne 1', type: 'text'}, {k: 'titre2', label: 'Titre, ligne 2 (italique terracotta)', type: 'text'}, {k: 'phrases', label: 'Une phrase par photo, une par ligne', type: 'lignes'}, {k: 'fin', label: 'Phrase de fin', type: 'text'}],
      slots: [{k: 'photos', label: 'Tes photos (dans l’ordre)', kind: 'images', requis: true}, {k: 'voix', label: 'Voix off ou musique (facultatif)', kind: 'audio'}],
      plan(d, m) {
        const ph = m.photos || [], fr = lignes(d.phrases), n = Math.max(ph.length, fr.length, 1), voix = m.voix;
        const fin = 2.6, dur = voix ? Math.max(5, voix.fin - voix.debut) : n * 3 + fin, per = (dur - fin) / n;
        return {dur, audios: voix ? [{m: voix, a: 0, b: dur, off: voix.debut}] : [], draw(g, t) {
          if (t >= dur - fin) {
            const lt = t - (dur - fin); papier(g, t); marque(g, 160); soleil(g, W / 2, 560, 70);
            g.save(); g.globalAlpha = ap(lt, 0.1); texte(g, d.fin || 'Et toi, laquelle de tes versions attend son tour ?', {x: 110, y: 700, w: 860, taille: 96, police: 'serifI', maxH: 600}); g.restore();
            return;
          }
          const i = Math.min(n - 1, Math.floor(t / per)), lt = t - i * per;
          const dessine = (k, a) => { g.save(); g.globalAlpha = a; media(g, ph[k], 0, 0, W, 1920, 'ta photo ' + (k + 1), 1 + 0.08 * ((t - k * per) / per)); g.restore(); };
          dessine(i, 1); if (i > 0 && lt < 0.45) dessine(i - 1, 1 - lt / 0.45);
          if (i === 0) {
            g.fillStyle = 'rgba(246,243,239,.92)'; g.fillRect(0, 0, W, 470); marque(g, 118);
            g.save(); g.globalAlpha = ap(t, 0.1); texte(g, d.titre1, {x: 90, y: 180, w: 900, taille: 92, police: 'serif', align: 'left', maxH: 100}); g.restore();
            g.save(); g.globalAlpha = ap(t, 0.3); texte(g, d.titre2, {x: 90, y: 280, w: 900, taille: 100, police: 'serifI', col: C.terra, align: 'left', maxH: 110}); g.restore();
          }
          if (fr[i]) { const p = ap(lt, 0.25, 0.4); g.save(); g.globalAlpha = p; g.translate(0, (1 - p) * 14); bande(g, fr[i]); g.restore(); }
        }};
      },
    },
    'reel-versus': {
      nom: 'Reel « même situation, deux versions »', format: 'reel', temps: 20, icone: 'Reel',
      besoins: ['2 photos ou 2 courts clips (version subie, version choisie)', 'Ta voix off, facultative'],
      champs: [{k: 'titre1', label: 'Titre, ligne 1', type: 'text'}, {k: 'titre2', label: 'Titre, ligne 2 (italique terracotta)', type: 'text'}, {k: 'texteA', label: 'Phrase de la version subie', type: 'text'}, {k: 'texteB', label: 'Phrase de la version choisie', type: 'text'}, {k: 'fin', label: 'Question de fin', type: 'text'}],
      slots: [{k: 'a', label: 'Version subie (photo ou clip)', kind: 'visuel', requis: true}, {k: 'b', label: 'Version choisie (photo ou clip)', kind: 'visuel', requis: true}, {k: 'voix', label: 'Ta voix off (facultative)', kind: 'audio'}],
      plan(d, m) {
        const voix = m.voix, dur = voix ? Math.max(8, voix.fin - voix.debut) : 15;
        const h = dur * 0.18, pa = dur * 0.27, fin = dur - h - 2 * pa;
        const vid = (s, a, b) => (m[s] && m[s].video ? [{m: m[s], a, b, off: m[s].debut}] : []);
        return {dur, audios: voix ? [{m: voix, a: 0, b: dur, off: voix.debut}] : [], videos: [...vid('a', h, dur), ...vid('b', h + pa, dur)], draw(g, t) {
          papier(g, t); marque(g, 160);
          if (t < h) {
            titre2(g, d.titre1 || 'Même journée.', d.titre2 || 'deux versions de toi', t, h);
            g.save(); g.globalAlpha = ap(t, 0.4); g.translate(0, (1 - ap(t, 0.4)) * 18); carte(g, 90, 700, 560, 420); pastille(g, 'Version subie', 130, 740, C.gris); g.restore();
            g.save(); g.globalAlpha = ap(t, 0.7); g.translate(0, (1 - ap(t, 0.7)) * 18); carte(g, 430, 880, 560, 420); pastille(g, 'Version choisie', 470, 920, C.rose); g.restore();
          } else if (t < h + 2 * pa) {
            const b = t >= h + pa, lt = t - h - (b ? pa : 0), s = b ? 'b' : 'a';
            titre2(g, b ? 'La version' : 'La version', b ? 'choisie' : 'subie', lt, pa);
            g.save(); g.globalAlpha = ap(lt, 0.1); g.translate(0, (1 - ap(lt, 0.1)) * 16);
            ombre(g, () => { rr(g, 90, 600, 900, 720, 32); g.fillStyle = C.carte; g.fill(); }); g.save(); rr(g, 90, 600, 900, 720, 32); g.clip(); media(g, m[s], 90, 600, 900, 720, b ? 'version choisie' : 'version subie'); g.restore();
            pastille(g, b ? 'Version choisie' : 'Version subie', 130, 640, b ? C.rose : C.gris); g.restore();
            const txt = b ? d.texteB : d.texteA; if (txt) { const p = ap(lt, 0.5, 0.4); g.save(); g.globalAlpha = p; bulle(g, txt, 1370); g.restore(); }
          } else {
            const lt = t - h - 2 * pa; titre2(g, 'Et toi,', 'laquelle ?', lt, fin + 1);
            [['a', 90, C.gris, 'Subie'], ['b', 560, C.rose, 'Choisie']].forEach(([s, x, f, l], k) => { const p = ap(lt, 0.1 + k * 0.15); g.save(); g.globalAlpha = p; g.translate(0, (1 - p) * 16);
              ombre(g, () => { rr(g, x, 600, 430, 640, 28); g.fillStyle = C.carte; g.fill(); }); g.save(); rr(g, x, 600, 430, 640, 28); g.clip(); media(g, m[s], x, 600, 430, 640, l); g.restore(); pastille(g, l, x + 26, 626, f, 18); g.restore(); });
            if (d.fin) { const p = ap(lt, 0.5, 0.4); g.save(); g.globalAlpha = p; bulle(g, d.fin, 1330); g.restore(); }
          }
        }};
      },
    },
    'carrousel-papier': {
      nom: 'Carrousel « papier »', format: 'carrousel', temps: 10, icone: 'Carrousel', studio: true,
      besoins: ['Rien : tout est prêt'],
      champs: [{k: 'slides', label: 'Slides, une par ligne', type: 'lignes'}], slots: [],
    },
    'carrousel-photo': {
      nom: 'Carrousel avec ta photo en couverture', format: 'carrousel', temps: 15, icone: 'Carrousel',
      besoins: ['1 photo de toi (verticale)'],
      champs: [{k: 'slides', label: 'Slides, une par ligne (la 1re va sur ta photo)', type: 'lignes', aide: 'Entoure un mot d’*étoiles* pour le colorer.'}],
      slots: [{k: 'photo', label: 'Ta photo de couverture', kind: 'image', requis: true}],
      images(d, m) {
        const sl = lignes(d.slides); if (!sl.length) sl.push('Ta première phrase');
        return sl.map((s, i) => ({h: 1350, draw(g) {
          if (i === 0) {
            media(g, m.photo, 0, 0, W, 1350, 'ta photo', 1, 0.35);
            const gr = g.createLinearGradient(0, 820, 0, 930); gr.addColorStop(0, 'rgba(246,243,239,0)'); gr.addColorStop(1, 'rgba(246,243,239,.95)'); g.fillStyle = gr; g.fillRect(0, 820, W, 110); g.fillStyle = 'rgba(246,243,239,.95)'; g.fillRect(0, 930, W, 420);
            texte(g, s, {x: 90, y: 950, w: 900, taille: 84, police: 'serifI', maxH: 260}); pied(g, 1350, i, sl.length);
          } else { papier(g); texte(g, s, {x: 130, y: 330, w: 820, taille: 96, police: 'serifI', maxH: 700}); if (i === sl.length - 1) soleil(g, W / 2, 190, 60, C.soleil); pied(g, 1350, i, sl.length); }
        }}));
      },
    },
    'photo-citation': {
      nom: 'Photo + phrase (post simple)', format: 'photo', temps: 5, icone: 'Photo',
      besoins: ['1 photo'],
      champs: [{k: 'phrase', label: 'Ta phrase', type: 'text', aide: 'Entoure un mot d’*étoiles* pour le colorer.'}],
      slots: [{k: 'photo', label: 'Ta photo', kind: 'image', requis: true}],
      images(d, m) {
        return [{h: 1350, draw(g) {
          papier(g); ombre(g, () => { rr(g, 90, 90, 900, 860, 28); g.fillStyle = C.carte; g.fill(); }); g.save(); rr(g, 90, 90, 900, 860, 28); g.clip(); media(g, m.photo, 90, 90, 900, 860, 'ta photo'); g.restore();
          texte(g, d.phrase, {x: 110, y: 1010, w: 860, taille: 70, police: 'serifI', maxH: 210}); pied(g, 1350, 0, 1);
        }}];
      },
    },
    'story-question': {
      nom: 'Story question à ta communauté', format: 'story', temps: 5, icone: 'Story',
      besoins: ['Une photo de toi, facultative'],
      champs: [{k: 'etiquette', label: 'Petite étiquette', type: 'text'}, {k: 'question', label: 'Ta question', type: 'text'}],
      slots: [{k: 'photo', label: 'Ta photo (facultative)', kind: 'image'}],
      images(d, m, apercu) {
        return [{h: 1920, draw(g) {
          papier(g, 2); marque(g, 200);
          let y = 360;
          if (m.photo) { g.save(); g.beginPath(); g.arc(W / 2, y + 140, 140, 0, Math.PI * 2); g.clip(); couverture(g, m.photo.el, W / 2 - 140, y, 280, 280, 1, 0.5, 0.35); g.restore(); y += 340; } else y += 120;
          g.save(); g.font = `800 24px ${SANS}`; const lab = (d.etiquette || 'On en parle ?').toUpperCase(); if ('letterSpacing' in g) g.letterSpacing = '4px'; const lw = g.measureText(lab).width + 46; g.restore();
          pastille(g, d.etiquette || 'On en parle ?', W / 2 - lw / 2, y, C.rose, 24);
          texte(g, d.question || 'Quelle version de toi as-tu mise de côté cette année ?', {x: 110, y: y + 100, w: 860, taille: 92, police: 'serif', maxH: 520});
          if (apercu) { g.save(); g.setLineDash([14, 12]); g.strokeStyle = C.doux; g.lineWidth = 3; rr(g, 190, 1260, 700, 300, 36); g.stroke(); g.fillStyle = C.doux; g.font = `700 30px ${SANS}`; g.textAlign = 'center'; g.fillText('Ici, ton sticker « Question »', W / 2, 1400); g.font = `600 24px ${SANS}`; g.fillText('(à ajouter dans Instagram, invisible sur l’image)', W / 2, 1450); g.restore(); }
        }}];
      },
    },
    'story-coulisses': {
      nom: 'Story coulisses (ta photo + un texte)', format: 'story', temps: 5, icone: 'Story',
      besoins: ['1 photo du moment'],
      champs: [{k: 'texte', label: 'Ton texte', type: 'text', aide: 'Entoure un mot d’*étoiles* pour le colorer.'}],
      slots: [{k: 'photo', label: 'Ta photo', kind: 'image', requis: true}],
      images(d, m) {
        return [{h: 1920, draw(g) {
          media(g, m.photo, 0, 0, W, 1920, 'ta photo');
          bulle(g, d.texte || 'Samedi, *9 h 30*. La maison dort encore.', 300);
          g.save(); g.font = `800 26px ${SANS}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 10; g.fillText('@version_manue', W / 2, 1700); g.restore();
        }}];
      },
    },
  };
  function titre2(g, l1, l2, t, dur) {
    const o = 1 - ap(t, dur - 0.3, 0.3);
    g.save(); g.globalAlpha = ap(t, 0) * o; g.translate(0, (1 - ap(t, 0)) * 16); texte(g, l1 || '', {x: 90, y: 270, w: 900, taille: 108, police: 'serif', align: 'left', maxH: 130}); g.restore();
    g.save(); g.globalAlpha = ap(t, 0.22) * o; g.translate(0, (1 - ap(t, 0.22)) * 16); texte(g, l2 || '', {x: 90, y: 395, w: 900, taille: 116, police: 'serifI', col: C.terra, align: 'left', maxH: 240, min: 60}); g.restore();
  }
  function bulle(g, txt, y) {
    g.save(); g.font = `800 52px ${SANS}`; const L = couper(g, mots(txt), 800); const h = L.lignes.length * 52 * 1.22 + 64; g.restore();
    carte(g, 90, y, 900, h, 28); texte(g, txt, {x: 140, y: y + 28, w: 800, taille: 52, police: 'sans', lh: 1.22});
  }
  function bande(g, txt) {
    g.save(); g.font = `italic 500 66px ${SERIF}`; const L = couper(g, mots(txt), 820); const h = L.lignes.length * 66 * 1.15 + 70; g.restore();
    carte(g, 90, 1420 - h, 900, h, 28); texte(g, txt, {x: 130, y: 1420 - h + 30, w: 820, taille: 66, police: 'serifI', lh: 1.15});
  }
  function pied(g, H, i, n) {
    g.save(); g.font = `800 30px ${SANS}`; g.fillStyle = C.terra; g.textAlign = 'center'; if ('letterSpacing' in g) g.letterSpacing = '2px'; g.fillText('@version_manue', W / 2, H - 70);
    if (n > 1) { g.font = `700 26px ${SANS}`; g.fillStyle = C.doux; g.textAlign = 'right'; g.fillText(`${i + 1} / ${n}`, W - 70, 92); }
    g.restore();
  }
  function commente(g, lt, mot, rep) {
    texte(g, 'Commente', {x: 0, y: 270, w: W, taille: 150, police: 'serif'});
    g.save(); g.globalAlpha = ap(lt, 0.1); g.translate(0, (1 - ap(lt, 0.1)) * 16); carte(g, 90, 680, 900, 150);
    g.beginPath(); g.arc(160, 755, 32, 0, Math.PI * 2); g.fillStyle = C.rose; g.fill();
    rr(g, 220, 712, 730, 86, 43); g.strokeStyle = C.terra; g.lineWidth = 2.5; g.stroke();
    const n = Math.floor(clamp((lt - 0.6) * 12, 0, mot.length)); g.font = `800 42px ${SANS}`; g.fillStyle = C.terra; if ('letterSpacing' in g) g.letterSpacing = '5px'; g.fillText(mot.toUpperCase().slice(0, n), 256, 770); g.restore();
    const p = ap(lt, 0.9 + mot.length / 12, 0.45); g.save(); g.globalAlpha = p; g.translate(0, (1 - p) * 16);
    g.beginPath(); g.arc(182, 925, 32, 0, Math.PI * 2); g.fillStyle = C.carte; g.fill(); soleil(g, 182, 925, 34);
    g.font = `600 38px ${SANS}`; const L = couper(g, mots(rep), 700); const h = L.lignes.length * 38 * 1.25 + 92;
    carte(g, 240, 880, 760, h); g.font = `800 22px ${SANS}`; g.fillStyle = C.doux; if ('letterSpacing' in g) g.letterSpacing = '3px'; g.fillText('VERSION_MANUE', 276, 926); g.restore();
    g.save(); g.globalAlpha = p; g.translate(0, (1 - p) * 16); g.font = `600 38px ${SANS}`; L.lignes.forEach((l, k) => { let x = 276; l.forEach((m) => { m.segs.forEach((z) => { g.fillStyle = C.encre; g.fillText(z.t, x, 980 + k * 47); x += z.w; }); x += L.sp; }); }); g.restore();
  }

  // ---------- Lecture et enregistrement des reels ----------
  let actx = null;
  function audioCtx() { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); return actx; }
  function brancher(el) { const a = audioCtx(); if (!el._src) { el._src = a.createMediaElementSource(el); el._src.connect(a.destination); } return el._src; }
  class Lecteur {
    constructor(canvas, plan, onTemps) { this.cv = canvas; this.g = canvas.getContext('2d'); this.plan = plan; this.onTemps = onTemps; this.t = 0; this.joue = false; }
    pistes() { return [...(this.plan.videos || []).map((v) => ({...v, el: v.m.el, video: true})), ...(this.plan.audios || []).map((a) => ({...a, el: a.m.el, son: true}))]; }
    dessiner(t) { this.t = t; const g = this.g; g.save(); g.clearRect(0, 0, this.cv.width, this.cv.height); this.plan.draw(g, t); g.restore(); this.onTemps && this.onTemps(t); }
    async caler(t) {
      await Promise.all(this.pistes().map((p) => new Promise((ok) => { const v = p.off + clamp(t - p.a, 0, p.b - p.a); if (Math.abs(p.el.currentTime - v) < 0.04) return ok(); p.el.addEventListener('seeked', ok, {once: true}); p.el.currentTime = v; setTimeout(ok, 1500); })));
      this.dessiner(t);
    }
    async jouer(depuis = this.t) {
      if (this.joue) return; if (depuis >= this.plan.dur - 0.05) depuis = 0;
      this.pistes().forEach((p) => { p.el.muted = !p.son; if (p.son) brancher(p.el); });
      await this.caler(depuis);
      this.joue = true; this.t0 = performance.now() - depuis * 1000;
      const tick = () => {
        if (!this.joue) return; const t = (performance.now() - this.t0) / 1000;
        if (t >= this.plan.dur) { this.dessiner(this.plan.dur - 0.001); this.stop(); this.fini && this.fini(); return; }
        this.pistes().forEach((p) => { const actif = t >= p.a && t < p.b; if (!actif) { if (!p.el.paused) p.el.pause(); return; } const v = p.off + (t - p.a); if (p.el.paused) { p.el.currentTime = v; p.el.play().catch(() => {}); } else if (Math.abs(p.el.currentTime - v) > 0.3) p.el.currentTime = v; });
        this.dessiner(t); this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    }
    stop() { this.joue = false; cancelAnimationFrame(this.raf); this.pistes().forEach((p) => p.el.pause()); }
    async enregistrer(onProgres) {
      if (!this.cv.captureStream || !window.MediaRecorder) throw new Error('non_supporte');
      // H.264 d'abord (accepté partout par Instagram) ; « video/mp4 » sans codec seulement sur Safari, où c'est du H.264
      const safari = /^((?!chrome|chromium|android|crios|fxios).)*safari/i.test(navigator.userAgent);
      const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1.4D401F,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4;codecs=avc1.42E01E,opus', 'video/mp4;codecs=avc1', ...(safari ? ['video/mp4'] : []), 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
      const mime = types.find((x) => MediaRecorder.isTypeSupported(x)); if (!mime) throw new Error('non_supporte');
      const flux = this.cv.captureStream(30), a = audioCtx(), dest = a.createMediaStreamDestination();
      this.pistes().filter((p) => p.son).forEach((p) => brancher(p.el).connect(dest));
      const ms = new MediaStream([...flux.getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const rec = new MediaRecorder(ms, {mimeType: mime, videoBitsPerSecond: 9e6, audioBitsPerSecond: 160e3}); const morceaux = [];
      rec.ondataavailable = (e) => e.data.size && morceaux.push(e.data);
      const fin = new Promise((ok) => (rec.onstop = ok));
      this.stop(); await this.caler(0); rec.start(500);
      await new Promise((ok) => { this.fini = ok; this.jouer(0); const iv = setInterval(() => { onProgres && onProgres(this.t / this.plan.dur); if (!this.joue) clearInterval(iv); }, 250); });
      this.fini = null; await new Promise((ok) => setTimeout(ok, 300)); rec.stop(); await fin;
      this.pistes().filter((p) => p.son).forEach((p) => { try { p.el._src.disconnect(dest); } catch (e) {} });
      flux.getTracks().forEach((tr) => tr.stop());
      return {blob: new Blob(morceaux, {type: mime.split(';')[0]}), ext: mime.startsWith('video/mp4') ? 'mp4' : 'webm'};
    }
  }

  // ---------- Fichiers de Manue ----------
  async function charger(file, kind) {
    const url = URL.createObjectURL(file);
    if (file.type.startsWith('image/')) { const img = new Image(); img.src = url; await img.decode().catch(() => {}); return {el: img, nom: file.name, url, image: true}; }
    const el = document.createElement(file.type.startsWith('audio/') ? 'audio' : 'video'); el.src = url; el.preload = 'auto'; el.playsInline = true; el.setAttribute('playsinline', ''); el.crossOrigin = 'anonymous';
    await new Promise((ok, ko) => { el.onloadedmetadata = ok; el.onerror = ko; setTimeout(ok, 8000); });
    if (el.tagName === 'VIDEO') await new Promise((ok) => { el.onloadeddata = ok; setTimeout(ok, 3000); });
    const duree = isFinite(el.duration) ? el.duration : 0;
    return {el, nom: file.name, url, video: el.tagName === 'VIDEO', audio: el.tagName === 'AUDIO', duree, debut: 0, fin: duree};
  }

  // ---------- Zip (images) ----------
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(files) {
    const enc = new TextEncoder(), parts = [], central = []; let off = 0;
    for (const f of files) {
      const name = enc.encode(f.name), crc = crc32(f.data), h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint32(14, crc, true); h.setUint32(18, f.data.length, true); h.setUint32(22, f.data.length, true); h.setUint16(26, name.length, true);
      parts.push(h, name, f.data);
      const cd = new DataView(new ArrayBuffer(46)); cd.setUint32(0, 0x02014b50, true); cd.setUint16(4, 20, true); cd.setUint16(6, 20, true); cd.setUint32(16, crc, true); cd.setUint32(20, f.data.length, true); cd.setUint32(24, f.data.length, true); cd.setUint16(28, name.length, true); cd.setUint32(42, off, true);
      central.push(cd, name); off += 30 + name.length + f.data.length;
    }
    const size = central.reduce((a, x) => a + x.byteLength, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, off, true);
    return new Blob([...parts, ...central, end], {type: 'application/zip'});
  }

  // ---------- Bibliothèque de départ (toujours disponible) ----------
  const DEPART = [
    {modele: 'reel-face-cam', titre: 'Ce qu’on m’a dit quand j’ai voulu changer', pilier: 'chemin', source_veille: 'Format signature : face caméra + titre magazine.', champs: {titre1: 'On m’a dit :', titre2: '« attends, ça va rentrer dans l’ordre »', textes: '9 semaines de congés, un *13e mois*…\nEt pourtant, quelque chose manquait.\nJe n’ai pas attendu.\nEt toi, on t’a déjà dit ça ?'}, legende: 'On m’a dit « attends, ça va rentrer dans l’ordre ». Je n’ai pas attendu. Et toi, quelle phrase t’a-t-on répétée quand tu as voulu changer ? Je te lis en commentaire.', hashtags: ['#mamanentrepreneure', '#reconversion', '#mindset']},
    {modele: 'reel-methode', titre: 'Mes 4 questions du matin', pilier: 'mindset', source_veille: 'Format qui se partage : une méthode simple en étapes.', champs: {accroche1: 'Même journée.', accroche2: 'deux versions de toi', etapes: 'Ressenti : Ce matin, je me sens…\nBesoin : De quoi ai-je besoin aujourd’hui ?\nPetit pas : Qu’est-ce que je fais en 10 minutes, rien que pour moi ?\nLa question : Que ferait la version de moi que j’aime ?', mot: 'VERSION', reponse: 'Je t’envoie mes 4 questions en DM.'}, legende: 'Les 4 questions que je me pose chaque matin pour choisir ma journée au lieu de la subir. Commente VERSION et je te les envoie.', hashtags: ['#mindsetmaman', '#routinematinale', '#maman']},
    {modele: 'reel-photos', titre: 'Mes versions de cette année', pilier: 'role', source_veille: 'Tendance de fin d’année : les rétrospectives en photos.', champs: {titre1: 'Mes versions', titre2: 'de cette année', phrases: 'Celle qui doutait.\nCelle qui a osé.\nCelle qui a ralenti.\nCelle qui recommence.', fin: 'Et toi, quelle version de toi as-tu rencontrée cette année ?'}, legende: 'Toutes mes versions ont le droit d’exister. Et toi, laquelle as-tu rencontrée cette année ?', hashtags: ['#bilan2026', '#maman', '#versiondemoi']},
    {modele: 'carrousel-papier', titre: 'La phrase qu’on m’a répétée', pilier: 'chemin', source_veille: 'Format signature : le carrousel papier se fait enregistrer.', champs: {slides: '« Attends, ça va rentrer dans l’ordre. »\nJe n’ai pas *attendu*.\nJ’étais sûre d’être carriériste.\nPuis je suis devenue *maman*.\nUn rôle de plus. Pas une version de moins.\nEt toi, quelle *version* de toi attend son tour ?\nEnvoie-le à celle qui a besoin de l’entendre.'}, legende: 'Un rôle de plus, pas une version de moins. Envoie-le à celle qui a besoin de l’entendre.', hashtags: ['#maman', '#reconversion', '#mindset']},
    {modele: 'photo-citation', titre: 'Ma phrase-signature', pilier: 'role', source_veille: 'Post simple pour garder le rythme une semaine chargée.', champs: {phrase: 'Toutes mes versions ont le *droit* d’exister.'}, legende: 'Toutes mes versions ont le droit d’exister. La maman, la pro, celle qui rêve encore. Et toi, laquelle as-tu mise de côté ?', hashtags: ['#maman', '#identite', '#versiondemoi']},
    {modele: 'story-question', titre: 'La question du lundi', pilier: 'parle', source_veille: 'Les stickers interactifs créent la conversation.', champs: {etiquette: 'On en parle ?', question: 'Quelle version de toi as-tu mise de côté cette année ?'}, legende: '', hashtags: []},
  ];

  // ---------- Interface ----------
  let X = null; // contexte fourni par le QG
  const $ = (s) => document.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const FMTN = {reel: 'Reel', carrousel: 'Carrousel', photo: 'Photo', story: 'Story'};
  const TEMPS = [[10, '10 min'], [20, '20 min'], [30, '30 min'], [60, '1 h'], [0, 'Tout']];
  let filtreT = 0, filtreF = '';
  function liste() {
    const out = []; const vs = (X.S.veilles || []).slice(0, 2);
    vs.forEach((v) => (v.montages || []).forEach((m, i) => { if (MODELES[m.modele]) out.push({...m, id: `m-${v.id}-${i}`, semaine: v.id}); }));
    if (out.length < 4) DEPART.forEach((m, i) => out.push({...m, id: `m-depart-${i}`, depart: true}));
    return out.map((m) => { const mo = MODELES[m.modele]; return {...m, format: mo.format, temps: m.temps || mo.temps, besoins: m.besoins || mo.besoins, etat: X.S.posts[m.id] || null}; });
  }
  const vignettes = {};
  function vignette(m) {
    const cle = m.id + JSON.stringify(m.champs || {}); if (vignettes[cle]) return vignettes[cle];
    const mo = MODELES[m.modele], cv = document.createElement('canvas'); let h = mo.format === 'reel' || mo.format === 'story' ? 1920 : 1350;
    cv.width = W; cv.height = h; const g = cv.getContext('2d'); const d = {...(m.champs || {})};
    try {
      if (mo.studio) { papier(g); texte(g, lignes(d.slides)[0] || '', {x: 130, y: 380, w: 820, taille: 100, police: 'serifI', maxH: 600}); pied(g, 1350, 0, 2); }
      else if (mo.images) mo.images(d, {}, true)[0].draw(g);
      else { const p = mo.plan(d, {}); p.draw(g, Math.min(p.dur * 0.5, mo === MODELES['reel-face-cam'] ? 2 : 1.6)); }
    } catch (e) { console.error(e); }
    const s = document.createElement('canvas'); s.width = 270; s.height = h / 4; s.getContext('2d').drawImage(cv, 0, 0, 270, h / 4);
    return (vignettes[cle] = s.toDataURL('image/jpeg', 0.82));
  }
  function rendreBord() {
    const el = $('#mList'); if (!el || !X) return;
    const tout = liste(), faits = tout.filter((m) => m.etat && ['ecrit', 'tourne', 'publie'].includes(m.etat.statut)).length;
    const v = (X.S.veilles || [])[0];
    $('#mSub').textContent = tout.some((m) => !m.depart) ? `${tout.filter((m) => !m.depart).length} montages tirés de ta veille du ${X.frDate(v.id)} · ${faits} déjà préparés` : 'Ta veille de dimanche ajoutera les montages de la semaine. En attendant, voici ta bibliothèque de base.';
    $('#mTemps').innerHTML = TEMPS.map(([v2, l]) => `<button class="${filtreT === v2 ? '' : 'ghost '}small" data-mt="${v2}" aria-pressed="${filtreT === v2}">${v2 ? 'J’ai ' + l : l}</button>`).join('');
    $('#mFmt').innerHTML = [['', 'Tous'], ['reel', 'Reels'], ['carrousel', 'Carrousels'], ['photo', 'Photos'], ['story', 'Stories']].map(([k, l]) => `<button class="${filtreF === k ? '' : 'ghost '}small" data-mf="${k}" aria-pressed="${filtreF === k}">${l}</button>`).join('');
    const vis = tout.filter((m) => (!filtreT || m.temps <= filtreT) && (!filtreF || m.format === filtreF));
    el.innerHTML = vis.length ? vis.map((m) => `<article class="mcard"><img src="${vignette(m)}" alt="" class="mthumb ${m.format}"><div class="mbody">
      <div><span class="pill">${FMTN[m.format]}</span><span class="pill">${m.temps} min</span>${m.etat?.statut === 'publie' ? '<span class="pill" style="background:var(--sage)">Publié</span>' : m.etat ? '<span class="pill" style="background:var(--sunbg)">Préparé</span>' : ''}</div>
      <h3>${esc(m.titre)}</h3><p class="small muted">${esc(MODELES[m.modele].nom)}</p>
      <p class="small"><b>Il te faut :</b> ${esc(m.besoins.join(' · '))}</p>${m.source_veille ? `<p class="small muted">${esc(m.source_veille)}</p>` : ''}
      <button data-mopen="${esc(m.id)}">${m.etat ? 'Reprendre' : 'Créer ce montage'}</button></div></article>`).join('')
      : '<p class="notice">Rien pour ce temps-là avec ce filtre. Essaie « Tout ».</p>';
  }

  // Atelier montage
  let cur = null; // {m, d, media, lecteur}
  function brouillon(id) { return X.ls.get('qg-montage-' + id, null); }
  async function ouvrir(id) {
    const m = liste().find((x) => x.id === id); if (!m) return;
    const mo = MODELES[m.modele];
    if (mo.studio) { X.openStudio(lignes(m.champs?.slides), m.legende, m.hashtags); return; }
    if (cur?.lecteur) cur.lecteur.stop();
    cur = {m, mo, d: {...(m.champs || {}), ...(brouillon(id) || {})}, media: {}, sortie: null};
    location.hash = '#montage';
    const v = $('#v-montage');
    const st = X.S.posts[id] || {};
    v.querySelector('.wrap').innerHTML = `<p><a href="#bord">← Tableau de bord</a></p>
      <div class="row" style="justify-content:space-between;align-items:flex-start"><div><span class="pill">${FMTN[mo.format]}</span><span class="pill">${m.temps} min</span><h1 style="margin-top:6px">${esc(m.titre)}</h1><p class="sub">${esc(mo.nom)}</p></div></div>
      ${m.source_veille ? `<p class="notice small">${esc(m.source_veille)}</p>` : ''}
      <div class="mgrid">
        <div class="card">
          <h2>1. Tes éléments</h2>
          ${mo.slots.map((s) => `<div class="slot"><label class="l" for="ms-${s.k}">${esc(s.label)}${s.requis ? '' : ' <span class="muted small">(facultatif)</span>'}</label>
            <input type="file" id="ms-${s.k}" data-slot="${s.k}" accept="${s.kind === 'video' ? 'video/*' : s.kind === 'audio' ? 'audio/*,video/*' : s.kind === 'visuel' ? 'image/*,video/*' : 'image/*'}" ${s.kind === 'images' ? 'multiple' : ''}>
            <div class="small muted" id="mi-${s.k}">${s.kind === 'images' ? 'Choisis plusieurs photos d’un coup, dans l’ordre.' : ''}</div></div>`).join('') || '<p class="small muted">Aucun fichier à ajouter.</p>'}
          <h2 style="margin-top:22px">2. Tes mots</h2>
          ${mo.champs.map((c) => `<label class="l" for="mc-${c.k}">${esc(c.label)}</label>${c.type === 'lignes' ? `<textarea id="mc-${c.k}" data-champ="${c.k}" style="min-height:150px">${esc(lignes(cur.d[c.k]).join('\n'))}</textarea>` : `<input id="mc-${c.k}" data-champ="${c.k}" value="${esc(cur.d[c.k] || '')}">`}${c.aide ? `<p class="small muted" style="margin:4px 0 0">${esc(c.aide)}</p>` : ''}`).join('')}
          <p class="small muted" style="margin-top:12px">Ce qui est entre [crochets] est à compléter avec ta vraie histoire.</p>
        </div>
        <div>
          <div class="card" style="position:sticky;top:76px">
            <h2>3. Ton montage</h2>
            <div id="mPrev"></div>
            <div class="row" style="margin-top:12px" id="mActs"></div>
            <div class="meter" id="mBarW" hidden><i id="mBar" style="width:0%"></i></div>
            <p class="small muted" id="mEtat" aria-live="polite"></p>
            <div id="mOut"></div>
          </div>
          <div class="card" style="margin-top:16px">
            <h2>4. Ta légende</h2>
            <textarea id="mLeg" style="min-height:150px">${esc(st.legende || m.legende || '')}${!st.legende && m.hashtags?.length ? '\n\n' + esc(m.hashtags.join(' ')) : ''}</textarea>
            <div class="row" style="margin-top:8px"><button class="ghost small" id="mCopy">Copier la légende</button><a class="btn ghost small" href="https://www.instagram.com/" target="_blank" rel="noopener">Ouvrir Instagram</a></div>
            <div class="row" style="margin-top:12px"><input id="mDate" type="date" value="${esc(st.date || X.today)}" style="width:auto" aria-label="Date"><input id="mHeure" type="time" value="${esc(st.heure || '20:45')}" style="width:auto" aria-label="Heure"><button class="ghost small" id="mPlan">${st.date ? 'Déplacer' : 'Ajouter à ma semaine'}</button>
            <select id="mSt" style="width:auto" aria-label="Statut">${X.ST.map(([k, l]) => `<option value="${k}" ${(st.statut || 'afaire') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
          </div>
        </div>
      </div>`;
    preparerApercu();
    v.querySelectorAll('[data-champ]').forEach((el) => el.addEventListener('input', () => { cur.d[el.dataset.champ] = el.value; X.ls.set('qg-montage-' + id, cur.d); rafraichir(); }));
    v.querySelectorAll('[data-slot]').forEach((el) => el.addEventListener('change', () => fichiers(el)));
    $('#mCopy').onclick = () => X.copy($('#mLeg').value);
    const sauver = (extra) => X.savePost(id, {titre: m.titre, format: mo.format === 'photo' ? 'post' : mo.format === 'story' ? 'stories' : mo.format, pilier: m.pilier, hooks: [m.titre], legende: $('#mLeg').value, modele: m.modele, champs: cur.d, statut: $('#mSt').value, source_veille: m.source_veille || '', ...extra});
    $('#mPlan').onclick = async () => { await sauver({date: $('#mDate').value, heure: $('#mHeure').value}); X.toast('Programmé dans ta semaine ✓'); };
    $('#mSt').onchange = () => sauver(X.S.posts[id]?.date ? {date: X.S.posts[id].date, heure: X.S.posts[id].heure} : {});
    $('#mLeg').onchange = () => { if (X.S.posts[id]) sauver({date: X.S.posts[id].date, heure: X.S.posts[id].heure}); };
  }
  async function fichiers(input) {
    const k = input.dataset.slot, s = cur.mo.slots.find((x) => x.k === k), info = $('#mi-' + k), fs = [...input.files];
    if (!fs.length) return;
    info.textContent = 'Chargement…';
    try {
      if (s.kind === 'images') { cur.media[k] = await Promise.all(fs.map((f) => charger(f))); info.textContent = `${fs.length} photo${fs.length > 1 ? 's' : ''} ✓`; }
      else {
        const x = await charger(fs[0]); cur.media[k] = x;
        if (x.video || x.audio) {
          info.innerHTML = `<span>${esc(x.nom)} · ${x.duree.toFixed(1)} s</span><div class="row" style="margin-top:6px"><label class="small">Couper le début <input type="number" step="0.1" min="0" max="${x.duree.toFixed(1)}" value="0" data-trim="debut" style="width:90px"></label><label class="small">Finir à <input type="number" step="0.1" min="0" max="${x.duree.toFixed(1)}" value="${x.duree.toFixed(1)}" data-trim="fin" style="width:90px"></label></div><p class="small muted" style="margin:4px 0 0">Enlève l’attente du début et le moment où tu coupes la caméra.</p>`;
          info.querySelectorAll('[data-trim]').forEach((el) => el.addEventListener('change', () => { const v = clamp(parseFloat(el.value) || 0, 0, x.duree); x[el.dataset.trim] = v; if (x.fin - x.debut < 1) x.fin = Math.min(x.duree, x.debut + 1); preparerApercu(); }));
        } else info.textContent = `${x.nom} ✓`;
      }
    } catch (e) { console.error(e); info.textContent = 'Ce fichier ne s’ouvre pas ici. Essaie une photo JPEG ou une vidéo MP4.'; }
    preparerApercu();
  }
  let minuterie = 0;
  function rafraichir() { clearTimeout(minuterie); minuterie = setTimeout(preparerApercu, 250); }
  function preparerApercu() {
    const mo = cur.mo, box = $('#mPrev'), acts = $('#mActs'); $('#mOut').innerHTML = '';
    if (cur.lecteur) cur.lecteur.stop();
    if (mo.plan) {
      if (!box.querySelector('canvas')) box.innerHTML = `<canvas id="mCv" width="${W}" height="1920" class="mcv"></canvas><input type="range" id="mPos" min="0" max="1000" value="0" aria-label="Position dans le reel" style="margin-top:8px">`;
      const plan = mo.plan(cur.d, cur.media), cv = $('#mCv');
      cur.lecteur = new Lecteur(cv, plan, (t) => { $('#mPos').value = Math.round((t / plan.dur) * 1000); $('#mEtat').textContent = `${t.toFixed(1)} s / ${plan.dur.toFixed(1)} s`; });
      cur.lecteur.fini = () => ($('#mPlay').textContent = 'Lire');
      cur.lecteur.caler(Math.min(1.5, plan.dur / 2));
      $('#mPos').oninput = () => { cur.lecteur.stop(); $('#mPlay').textContent = 'Lire'; cur.lecteur.caler((+$('#mPos').value / 1000) * plan.dur); };
      const manque = mo.slots.filter((s) => s.requis && !cur.media[s.k]);
      acts.innerHTML = `<button class="ghost" id="mPlay">Lire</button><button id="mGo" ${manque.length ? 'disabled' : ''}>Fabriquer mon reel</button>${manque.length ? `<span class="small muted">Ajoute d’abord : ${esc(manque.map((s) => s.label.toLowerCase()).join(', '))}</span>` : ''}`;
      $('#mPlay').onclick = () => { if (cur.lecteur.joue) { cur.lecteur.stop(); $('#mPlay').textContent = 'Lire'; } else { audioCtx(); cur.lecteur.jouer(); $('#mPlay').textContent = 'Pause'; } };
      $('#mGo').onclick = fabriquerReel;
    } else {
      const imgs = mo.images(cur.d, cur.media, false);
      cur.canvases = imgs.map((im) => { const c = document.createElement('canvas'); c.width = W; c.height = im.h; im.draw(c.getContext('2d')); return c; });
      box.innerHTML = `<div class="cprev">${cur.canvases.map((c, i) => `<figure><img src="${c.toDataURL('image/jpeg', 0.9)}" alt="Image ${i + 1}"><figcaption><span>${imgs.length > 1 ? 'Slide ' + (i + 1) : 'Ton image'}</span><button class="ghost small" data-mimg="${i}" ${X.S.dl ? '' : 'hidden'}>Enregistrer</button></figcaption></figure>`).join('')}</div>`;
      if (mo.format === 'story' && mo.images(cur.d, cur.media, true)) { const c = document.createElement('canvas'); c.width = W; c.height = 1920; mo.images(cur.d, cur.media, true)[0].draw(c.getContext('2d')); box.querySelector('img').src = c.toDataURL('image/jpeg', 0.9); box.insertAdjacentHTML('beforeend', '<p class="small muted">L’encadré en pointillés n’apparaît que dans l’aperçu : il te montre où poser ton sticker.</p>'); }
      box.querySelectorAll('[data-mimg]').forEach((b) => (b.onclick = () => enregistrerImages([+b.dataset.mimg])));
      const manque = mo.slots.filter((s) => s.requis && !cur.media[s.k]);
      acts.innerHTML = `<button id="mGo" ${X.S.dl ? '' : 'hidden'}>${cur.canvases.length > 1 ? 'Tout enregistrer (zip)' : 'Enregistrer l’image'}</button>${manque.length ? `<span class="small muted">Ajoute ${esc(manque.map((s) => s.label.toLowerCase()).join(', '))} pour remplacer l’emplacement vide.</span>` : ''}${X.S.dl ? '' : '<span class="small muted">Sur téléphone : appui long sur l’image pour l’enregistrer.</span>'}`;
      if ($('#mGo')) $('#mGo').onclick = () => enregistrerImages(cur.canvases.map((_, i) => i));
    }
  }
  const nomFichier = (ext, i) => `${(cur.m.titre || 'montage').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 40)}${i != null ? '-' + String(i + 1).padStart(2, '0') : ''}.${ext}`;
  const enBlob = (c) => new Promise((ok) => c.toBlob(ok, 'image/png'));
  async function enregistrerImages(idx) {
    try {
      if (idx.length === 1) await X.S.dl.save({filename: nomFichier('png', cur.canvases.length > 1 ? idx[0] : null), data: await enBlob(cur.canvases[idx[0]])});
      else { const files = await Promise.all(idx.map(async (i) => ({name: nomFichier('png', i), data: new Uint8Array(await (await enBlob(cur.canvases[i])).arrayBuffer())}))); await X.S.dl.save({filename: nomFichier('zip'), data: zip(files)}); }
      X.toast('Enregistré ✓'); marquer();
    } catch (e) { erreurDl(e); }
  }
  function erreurDl(e) { if (e?.code === 'declined') return; if (e?.code === 'rate_limited') return X.toast('Une fenêtre est déjà ouverte : valide-la d’abord'); X.toast(e?.code === 'host_unavailable' ? 'Cette appli ne peut pas enregistrer : ouvre ton QG dans un navigateur' : 'Enregistrement impossible ici'); }
  function marquer() { const id = cur.m.id, p = X.S.posts[id]; if (!p || !p.statut || p.statut === 'afaire') { $('#mSt').value = 'tourne'; $('#mSt').dispatchEvent(new Event('change')); } }
  async function fabriquerReel() {
    const b = $('#mGo'); b.disabled = true; $('#mPlay').disabled = true; $('#mBarW').hidden = false; $('#mOut').innerHTML = '';
    $('#mEtat').textContent = 'Je fabrique ton reel en temps réel : garde cet écran ouvert…';
    try {
      const r = await cur.lecteur.enregistrer((p) => ($('#mBar').style.width = Math.round(p * 100) + '%'));
      cur.sortie = r; const url = URL.createObjectURL(r.blob);
      $('#mOut').innerHTML = `<h3 style="margin-top:14px">Ton reel est prêt</h3><video src="${url}" controls playsinline class="mcv" style="max-height:420px"></video>
        <div class="row" style="margin-top:8px"><button id="mSave" ${X.S.dl ? '' : 'hidden'}>Enregistrer la vidéo</button><span class="small muted">${(r.blob.size / 1048576).toFixed(1)} Mo · ${r.ext.toUpperCase()}</span></div>
        ${r.ext === 'webm' ? '<p class="notice small">Ce navigateur ne sait fabriquer que du WebM, qu’Instagram n’accepte pas toujours. Pour un MP4, ouvre ton QG dans Safari sur ton iPhone ou dans un Chrome récent.</p>' : ''}`;
      if ($('#mSave')) $('#mSave').onclick = async () => { try { await X.S.dl.save({filename: nomFichier(r.ext), data: r.blob}); X.toast('Vidéo enregistrée ✓'); marquer(); } catch (e) { erreurDl(e); } };
      $('#mEtat').textContent = 'Terminé.';
    } catch (e) {
      console.error(e); $('#mEtat').textContent = e.message === 'non_supporte' ? 'Ce navigateur ne sait pas fabriquer de vidéo. Ouvre ton QG dans Safari (iPhone) ou Chrome (ordinateur).' : 'La fabrication a échoué. Réessaie, en gardant cet écran au premier plan.';
    }
    b.disabled = false; $('#mPlay').disabled = false; $('#mBarW').hidden = true;
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-mt]'); if (t) { filtreT = +t.dataset.mt; X.ls.set('qg-mtemps', filtreT); return rendreBord(); }
    const f = e.target.closest('[data-mf]'); if (f) { filtreF = f.dataset.mf; return rendreBord(); }
    const o = e.target.closest('[data-mopen]'); if (o) return ouvrir(o.dataset.mopen);
  });

  window.Montages = {
    MODELES, DEPART,
    init(ctx) { X = ctx; filtreT = X.ls.get('qg-mtemps', 0); const go = () => rendreBord(); document.fonts ? Promise.all([document.fonts.load(`600 40px ${SERIF}`), document.fonts.load(`italic 500 40px ${SERIF}`), document.fonts.load(`800 40px ${SANS}`)]).then(() => { Object.keys(vignettes).forEach((k) => delete vignettes[k]); go(); }, go) : go(); },
    rendre: () => rendreBord(),
    quitter() { if (cur?.lecteur) cur.lecteur.stop(); },
    ouvrir,
    actif: () => !!cur,
  };
})();
