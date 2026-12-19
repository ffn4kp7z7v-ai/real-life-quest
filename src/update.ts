// Sorgt dafuer, dass die Homescreen-App (v. a. iPhone) nicht an einer alten Version haengen bleibt.
declare const __BUILD__: string;
export const BUILD: string = __BUILD__;

/** Service-Worker abmelden, App-Zwischenspeicher leeren und neu laden. Daten (IndexedDB) bleiben. */
export async function hardReload(): Promise<void> {
  try {
    const regs = (await navigator.serviceWorker?.getRegistrations?.()) ?? [];
    await Promise.all(regs.map((r) => r.unregister()));
  } catch {
    /* egal */
  }
  try {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => !k.startsWith('ocr') && !k.startsWith('pdf')).map((k) => caches.delete(k)));
  } catch {
    /* egal */
  }
  location.reload();
}

/** Fragt die Live-Version ab; ist sie neuer, wird einmal hart neu geladen. */
export async function checkVersion(): Promise<void> {
  if (!navigator.onLine) return;
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const { build } = (await res.json()) as { build?: string };
    if (!build || build === BUILD) return;
    // Nur einmal pro neuer Version versuchen, damit es keine Endlosschleife gibt.
    if (sessionStorage.getItem('rlq-tried') === build) return;
    sessionStorage.setItem('rlq-tried', build);
    await hardReload();
  } catch {
    /* offline o. ae. */
  }
}
