// Remplace l'enregistrement PWA dans la version de test (lien privé), qui n'a pas de service worker.
export function registerSW(_opts?: unknown) { return () => Promise.resolve() }
