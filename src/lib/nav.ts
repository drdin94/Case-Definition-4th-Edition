// How many in-app page changes have happened, so Back never leaves the guide from a shared link.
export const nav = { moves: 0 };

export function parseDiseaseId(raw: string) {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw; // a mistyped link shows "not found" instead of a blank page
  }
}

const SITE = 'Case Definitions, 4th Edition';
const PAGES: Record<string, string> = { timing: 'When to notify', changes: 'What changed', glossary: 'Glossary', forms: 'Notification forms', about: 'About' };

// Browser tabs, history and screen readers tell pages apart by this.
export function titleFor(page: string, disease?: string) {
  const name = page === 'disease' ? (disease ?? 'Disease not found') : PAGES[page];
  return name ? `${name} · ${SITE}` : SITE;
}

// Private modes and locked-down browsers throw on storage; the guide must still open.
export const seenWelcome = {
  get() { try { return localStorage.getItem('entered') === '1'; } catch { return false; } },
  set() { try { localStorage.setItem('entered', '1'); } catch { /* shows again next visit */ } },
};
