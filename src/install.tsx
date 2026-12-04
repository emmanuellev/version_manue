import { useEffect, useState } from 'react'

// Installation sur l'écran d'accueil.
// - Android / Chrome : le navigateur envoie « beforeinstallprompt », on le garde pour un vrai bouton « Installer ».
// - iPhone / iPad : aucun bouton possible, Safari exige Partager → « Sur l'écran d'accueil ». On guide pas à pas.
// - Navigateurs intégrés (Instagram, Facebook, Messenger…) : impossible d'installer, il faut ouvrir dans Safari / Chrome.

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferred: BeforeInstallPromptEvent | null = null
const listeners = new Set<() => void>()

// Branché dès le chargement du fichier : l'événement peut arriver avant l'affichage de l'accueil.
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault()
    deferred = e as BeforeInstallPromptEvent
    listeners.forEach(l => l())
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    listeners.forEach(l => l())
  })
}

export type Platform = 'installed' | 'ios-safari' | 'ios-autre' | 'in-app' | 'android' | 'desktop'

export function detectPlatform(): Platform {
  const ua = navigator.userAgent
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true
  if (standalone) return 'installed'
  // Affichée dans une autre page (lien de test Claude) : on ne peut pas installer depuis là.
  let embedded = false
  try { embedded = window.self !== window.top } catch { embedded = true }
  if (embedded) return 'desktop'
  if (/FBAN|FBAV|Instagram|Messenger|Line\/|LinkedInApp|Snapchat|TikTok|wv\)/i.test(ua)) return 'in-app'
  const ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  if (ios) return /CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua) ? 'ios-autre' : 'ios-safari'
  if (/Android/i.test(ua)) return 'android'
  return 'desktop'
}

const DISMISS_KEY = 'version_manue:install-dismissed'
function dismissedRecently() {
  try {
    const t = Number(localStorage.getItem(DISMISS_KEY) || 0)
    return Date.now() - t < 3 * 86400000
  } catch { return false }
}

function useInstall() {
  const [, force] = useState(0)
  useEffect(() => {
    const l = () => force(x => x + 1)
    listeners.add(l)
    return () => { listeners.delete(l) }
  }, [])
  return deferred
}

/** Le guide d'installation, utilisé dans la bannière de l'accueil et dans « À propos ». */
export function InstallGuide({ platform }: { platform: Platform }) {
  const prompt = useInstall()
  const [done, setDone] = useState(false)

  if (platform === 'installed' || done) return <p style={{ margin: 0 }}>✔ L'app est installée sur ton téléphone.</p>

  if (prompt) return (
    <button className="btn" onClick={async () => {
      await prompt.prompt()
      const { outcome } = await prompt.userChoice
      if (outcome === 'accepted') setDone(true)
    }}>📲 Installer l'app</button>
  )

  if (platform === 'ios-safari') return (
    <ol className="install-steps">
      <li>Touche le bouton <strong>Partager</strong> <span className="ios-share" aria-hidden>⬆︎</span> en bas de Safari (ou en haut sur iPad).</li>
      <li>Fais défiler et choisis <strong>« Sur l'écran d'accueil »</strong> ➕.</li>
      <li>Touche <strong>« Ajouter »</strong> en haut à droite. L'icône soleil apparaît sur ton écran ☀</li>
    </ol>
  )

  if (platform === 'ios-autre' || platform === 'in-app') return (
    <>
      <p style={{ marginBottom: 8 }}><strong>Ouvre d'abord ce lien dans {platform === 'in-app' ? (/iPhone|iPad/i.test(navigator.userAgent) ? 'Safari' : 'Chrome') : 'Safari'}.</strong> {platform === 'in-app' ? "Depuis Instagram, Facebook ou Messenger, l'installation n'est pas possible." : "Sur iPhone, l'installation se fait depuis Safari."}</p>
      <p className="small" style={{ margin: 0 }}>Touche les <strong>⋯</strong> ou l'icône de partage, puis <strong>« Ouvrir dans le navigateur »</strong>. Tu peux aussi copier le lien et le coller dans {/iPhone|iPad/i.test(navigator.userAgent) ? 'Safari' : 'Chrome'}.</p>
      <CopyLink />
    </>
  )

  if (platform === 'android') return (
    <ol className="install-steps">
      <li>Dans Chrome, touche le menu <strong>⋮</strong> en haut à droite.</li>
      <li>Choisis <strong>« Installer l'application »</strong> ou <strong>« Ajouter à l'écran d'accueil »</strong>.</li>
      <li>Confirme. L'icône soleil apparaît sur ton écran ☀</li>
    </ol>
  )

  return <p className="small" style={{ margin: 0 }}>Ouvre ce lien sur ton téléphone pour installer l'app sur ton écran d'accueil.</p>
}

function CopyLink() {
  const [ok, setOk] = useState(false)
  const url = location.href.split('#')[0]
  return (
    <div className="row" style={{ marginTop: 10 }}>
      <input type="text" readOnly value={url} onFocus={e => e.currentTarget.select()} aria-label="Lien de l'app" />
      <button className="btn secondaire" style={{ flex: 'none', width: 'auto' }} onClick={() => {
        navigator.clipboard?.writeText(url).then(() => setOk(true), () => setOk(false))
      }}>{ok ? 'Copié' : 'Copier'}</button>
    </div>
  )
}

/** Bannière de l'accueil : visible tant que l'app n'est pas installée (sauf sur ordinateur). */
export function InstallBanner() {
  const platform = detectPlatform()
  const prompt = useInstall()
  const [hidden, setHidden] = useState(dismissedRecently())
  if (hidden || platform === 'installed' || (platform === 'desktop' && !prompt)) return null
  return (
    <div className="card install fade-in">
      <div className="top" style={{ marginBottom: 6 }}>
        <span className="tag" style={{ margin: 0 }}>📲 Installe l'app sur ton téléphone</span>
        <button className="btn lien" style={{ padding: 0 }} onClick={() => {
          try { localStorage.setItem(DISMISS_KEY, String(Date.now())) } catch { /* ignore */ }
          setHidden(true)
        }}>Plus tard</button>
      </div>
      <p className="small" style={{ marginBottom: 10 }}>Elle sera sur ton écran d'accueil comme une vraie app, en plein écran, et marchera même sans connexion.</p>
      <InstallGuide platform={platform} />
    </div>
  )
}
