// Génère les visuels réseaux sociaux de version_manue (PNG), aux couleurs de l'app.
// Utilisation : node communication/visuels/generer.mjs
// Prérequis : Playwright (npm i -D playwright && npx playwright install chromium). Les polices (Fraunces, Nunito, licence OFL) sont dans polices/.
// Pour créer de nouveaux visuels, ajoute des entrées dans les tableaux ci-dessous et relance.

import { chromium } from 'playwright'
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = dirname(fileURLToPath(import.meta.url))
const HANDLE = '@version_manue'

const C = {
  creme: '#FFF6EC', terracotta: '#C8643B', fonce: '#8A3E22', soleil: '#F2B84B', soleilClair: '#FCE3A6',
  peche: '#F8D3C0', rose: '#F4C7C3', sauge: '#CFE0C3', ciel: '#CFE3EA', lilas: '#E3D5EA', texte: '#4A2A1C', doux: '#8C6A58',
}
const font = f => readFileSync(join(OUT, 'polices', f)).toString('base64')
const FONDS = [C.peche, C.sauge, C.rose, C.ciel, C.soleilClair, C.lilas]

function sun(size, rays = 16) {
  const core = 40, len = 26
  const lines = Array.from({ length: rays }, (_, i) => {
    const a = (i / rays) * Math.PI * 2, r1 = core + 10, r2 = r1 + len * (i % 2 ? 0.7 : 1)
    return `<line x1="${100 + Math.cos(a) * r1}" y1="${100 + Math.sin(a) * r1}" x2="${100 + Math.cos(a) * r2}" y2="${100 + Math.sin(a) * r2}"/>`
  }).join('')
  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}">
    <circle cx="100" cy="100" r="${core + 30}" fill="${C.soleilClair}" opacity=".45"/>
    <g stroke="${C.terracotta}" stroke-width="5" stroke-linecap="round">${lines}</g>
    <circle cx="100" cy="100" r="${core}" fill="${C.soleil}"/>
    <circle cx="86" cy="94" r="3.5" fill="${C.fonce}"/><circle cx="114" cy="94" r="3.5" fill="${C.fonce}"/>
    <path d="M86 108 q14 12 28 0" fill="none" stroke="${C.fonce}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="78" cy="106" r="5" fill="#F4A98C" opacity=".7"/><circle cx="122" cy="106" r="5" fill="#F4A98C" opacity=".7"/>
  </svg>`
}

const BASE_CSS = `
  @font-face{font-family:Fraunces;font-weight:700;src:url(data:font/woff2;base64,${font('Fraunces-Bold.woff2')})}
  @font-face{font-family:Nunito;font-weight:200 1000;src:url(data:font/woff2;base64,${font('Nunito.woff2')})}
  *{box-sizing:border-box;margin:0;padding:0}
  body{width:var(--w);height:var(--h);background:${C.creme};font-family:Nunito,sans-serif;color:${C.texte};overflow:hidden}
  .page{position:relative;width:100%;height:100%;padding:110px 96px;display:flex;flex-direction:column;justify-content:center}
  h1,h2,.serif{font-family:Fraunces,Georgia,serif;font-optical-sizing:none;font-variation-settings:"opsz" 48,"WONK" 0,"SOFT" 0;color:${C.fonce};font-weight:700;line-height:1.12}
  .tag{font-weight:800;letter-spacing:.14em;text-transform:uppercase;font-size:28px;color:${C.terracotta};margin-bottom:34px}
  .foot{position:absolute;left:96px;right:96px;bottom:64px;display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:26px;color:${C.doux}}
  .blob{position:absolute;border-radius:50%;filter:blur(2px);opacity:.55;z-index:-1}
  .card{background:#FFFDF9;border-radius:44px;padding:70px 64px;box-shadow:0 18px 50px rgba(138,62,34,.12)}
  .src{font-size:26px;color:${C.doux};margin-top:36px;font-style:italic}
  strong{color:${C.fonce}}
`

const nbsp = t => t.replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1')
const html = (w, h, body) => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>:root{--w:${w}px;--h:${h}px}${BASE_CSS}</style></head><body>${nbsp(body)}</body></html>`
const foot = (left = HANDLE, right = '') => `<div class="foot"><span>${left}</span><span>${right}</span></div>`
const blobs = (c1, c2) => `<div class="blob" style="width:620px;height:620px;background:${c1};top:-180px;right:-200px"></div><div class="blob" style="width:520px;height:520px;background:${c2};bottom:-160px;left:-180px"></div>`

// ---------- Contenus ----------

const SIGNES = [
  'Au restaurant, tu attends de savoir ce que les autres prennent.',
  'Tu dis « désolée » plus souvent que « merci ».',
  'Tu sais ce que ta mère, ton patron et ton conjoint pensent. <strong>Toi</strong>, tu n\'es pas sûre.',
  'On te dit « toi, tu es facile à vivre », et tu le prends comme ta seule qualité.',
  'Ton temps libre sert à rattraper le temps des autres.',
  'Quand on te demande « et toi, tu as envie de quoi ? », tu as un blanc.',
  'Tu te dis « je suis comme ça ».',
]

const CITATIONS = [
  { t: 'Qu\'est-ce que tu as arrêté de faire pour être plus « facile à vivre » ?', tag: 'La question du jour' },
  { t: '« Je suis comme ça » n\'est pas une fatalité.', tag: 'version_manue' },
  { t: 'Rater un jour ne casse rien. Seule règle : jamais deux fois de suite.', tag: 'Ici, c\'est doux' },
  { t: 'Ceux qui « ont de la volonté » croisent juste moins de tentations.', tag: 'Hacker ton cerveau', src: 'd\'après Hofmann et al. (2012) ; Wendy Wood' },
  { t: 'À quoi as-tu dit oui cette semaine alors que tout ton corps disait non ?', tag: 'La question du jour' },
  { t: 'Chaque petite action est un vote pour la femme que tu choisis d\'être.', tag: 'Le principe', src: 'd\'après James Clear' },
  { t: 'Si personne ne pouvait jamais savoir ce que tu fais demain, que ferais-tu différemment ?', tag: 'La question du jour' },
  { t: 'La dopamine, c\'est l\'envie. Pas le plaisir.', tag: 'Hacker ton cerveau', src: 'Judson Brewer, The Craving Mind' },
]

const DEFI = [
  'Trie tes valeurs : <strong>C\'est moi</strong> / On me l\'a appris / Pas moi.',
  'Compte tes « désolée ». Remplaces-en un par <strong>« merci »</strong>.',
  'Écris un « je suis comme ça »… et <strong>d\'où il vient</strong>.',
  'Décris-la en une phrase : <strong>« Je suis une femme qui… »</strong>',
  'Écris ton <strong>« si… alors… »</strong> pour ton moment critique.',
  'Change <strong>une seule chose</strong> dans ton environnement.',
  'Pendant une heure, marche, parle et décide <strong>comme si tu étais déjà elle</strong>.',
]

const I = (d) => `<svg viewBox="0 0 100 100" width="300" height="300" fill="none" stroke="${C.fonce}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`
const UNE = [
  { t: 'Commence ici', e: sun(320, 20) },
  { t: 'L\'app', e: I('<rect x="28" y="10" width="44" height="80" rx="10"/><line x1="44" y1="80" x2="56" y2="80"/><circle cx="50" cy="44" r="12" fill="' + C.soleil + '" stroke="none"/>') },
  { t: 'Cerveau', e: I('<path d="M50 18c-10-8-28-2-28 14-10 4-10 22 0 26 0 14 16 22 28 14 12 8 28 0 28-14 10-4 10-22 0-26 0-16-18-22-28-14z"/><line x1="50" y1="18" x2="50" y2="72"/>') },
  { t: 'Défi 7j', e: I('<rect x="16" y="20" width="68" height="64" rx="10"/><line x1="16" y1="38" x2="84" y2="38"/><line x1="34" y1="12" x2="34" y2="26"/><line x1="66" y1="12" x2="66" y2="26"/><text x="50" y="74" text-anchor="middle" font-family="Fraunces" font-size="30" fill="' + C.terracotta + '" stroke="none">7</text>') },
  { t: 'Vos mots', e: I('<path d="M50 84C20 64 12 48 12 34c0-12 9-20 20-20 8 0 14 4 18 10 4-6 10-10 18-10 11 0 20 8 20 20 0 14-8 30-38 50z" fill="' + C.soleil + '"/>') },
  { t: 'Sources', e: I('<path d="M50 24c-10-8-26-8-36-4v62c10-4 26-4 36 4 10-8 26-8 36-4V20c-10-4-26-4-36 4z"/><line x1="50" y1="24" x2="50" y2="86"/>') },
]

// ---------- Gabarits ----------

const W = 1080, H = 1350
const jobs = []

// Carrousel « 7 signes » (10 slides)
jobs.push(['carrousel-signes-01.png', W, H, `<div class="page">${blobs(C.peche, C.soleilClair)}
  <div style="margin-bottom:40px">${sun(170)}</div>
  <p class="tag">7 signes</p>
  <h1 style="font-size:86px">que tu t'es tellement adaptée que tu ne sais plus ce qui te ressemble</h1>
  ${foot(HANDLE, 'Glisse →')}</div>`])
SIGNES.forEach((s, i) => jobs.push([`carrousel-signes-${String(i + 2).padStart(2, '0')}.png`, W, H, `<div class="page">
  <div class="card" style="background:${FONDS[i % FONDS.length]}">
    <div class="serif" style="font-size:150px;color:${C.terracotta};line-height:1">${i + 1}</div>
    <p style="font-size:62px;line-height:1.3;margin-top:30px;font-weight:600">${s}</p>
  </div>${foot(HANDLE, `${i + 2}/10`)}</div>`]))
jobs.push(['carrousel-signes-09.png', W, H, `<div class="page">${blobs(C.sauge, C.rose)}
  <p class="tag">Ce n'est pas un défaut</p>
  <h1 style="font-size:84px;margin-bottom:44px">C'était intelligent.</h1>
  <p style="font-size:46px;line-height:1.45">Enfant, quand on doit choisir entre être soi et être aimée, on choisit d'être aimée.<br><br><strong>Aujourd'hui, tu as le droit de choisir autrement.</strong></p>
  <p class="src">d'après Gabor Maté, attachement et authenticité</p>
  ${foot(HANDLE, '9/10')}</div>`])
jobs.push(['carrousel-signes-10.png', W, H, `<div class="page" style="align-items:center;text-align:center">${blobs(C.soleilClair, C.peche)}
  ${sun(240, 20)}
  <h1 style="font-size:72px;margin:40px 0 30px">Enregistre-le.</h1>
  <p style="font-size:46px;line-height:1.4">Et envoie-le à celle<br>qui dit toujours oui. 💛</p>
  <p style="font-size:34px;margin-top:60px;font-weight:700;color:${C.terracotta}">L'app gratuite version_manue · lien en bio</p>
  ${foot(HANDLE, '10/10')}</div>`])

// Citations (1080×1350)
CITATIONS.forEach((q, i) => jobs.push([`citation-${String(i + 1).padStart(2, '0')}.png`, W, H, `<div class="page">${blobs(FONDS[i % 6], FONDS[(i + 2) % 6])}
  <div style="margin-bottom:30px">${sun(130)}</div>
  <p class="tag">${q.tag}</p>
  <h1 style="font-size:${q.t.length > 80 ? 70 : 84}px">${q.t}</h1>
  ${q.src ? `<p class="src">${q.src}</p>` : ''}
  ${foot()}</div>`]))

// Défi 7 jours (1080×1350)
DEFI.forEach((d, i) => jobs.push([`defi-jour-${i + 1}.png`, W, H, `<div class="page">${blobs(FONDS[i % 6], C.soleilClair)}
  <p class="tag">Défi · 7 jours pour te retrouver</p>
  <div style="display:flex;align-items:baseline;gap:20px;margin-bottom:50px">
    <span class="serif" style="font-size:220px;color:${C.terracotta};line-height:.9">${i + 1}</span>
    <span class="serif" style="font-size:80px;color:${C.doux}">/7</span></div>
  <div class="card"><p style="font-size:30px;font-weight:800;color:${C.terracotta};letter-spacing:.1em;text-transform:uppercase;margin-bottom:22px">Le mini-pas du jour</p>
  <p style="font-size:56px;line-height:1.32;font-weight:600">${d}</p>
  <p style="font-size:32px;color:${C.doux};margin-top:30px">5 minutes. Pas parfait : fait.</p></div>
  ${foot(HANDLE, '#7jourspourteretrouver')}</div>`]))

// Couvertures de stories à la une (1080×1080, rognées en cercle par Instagram)
UNE.forEach((u, i) => jobs.push([`une-${String(i + 1).padStart(2, '0')}-${u.t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}.png`, 1080, 1080,
  `<div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:${FONDS[i]}">
    <div style="height:330px;display:flex;align-items:center">${u.e}</div>
    <div class="serif" style="font-size:96px;margin-top:30px">${u.t}</div></div>`]))

// Bannière LinkedIn (1584×396)
jobs.push(['banniere-linkedin.png', 1584, 396, `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:flex-end;padding:0 90px;gap:50px;background:linear-gradient(100deg,${C.creme} 0%,${C.peche} 100%)">
  <div style="text-align:right"><h1 style="font-size:58px">« Je suis comme ça » n'est pas une fatalité.</h1>
  <p style="font-size:30px;margin-top:16px;font-weight:600">version_manue · l'app pour redevenir celle qui te ressemble</p></div>
  ${sun(220, 20)}</div>`])

// ---------- Rendu ----------
mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ deviceScaleFactor: 1 })
for (const [name, w, h, body] of jobs) {
  await page.setViewportSize({ width: w, height: h })
  await page.setContent(html(w, h, body), { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: join(OUT, name) })
  console.log('✔', name)
}
await browser.close()
