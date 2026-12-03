/**
 * Pure routing helpers for Agência KemaLab institutional legal pages.
 */

export type AppRoute = 'home' | 'privacidade' | 'termos';

export type LegalPageId = Exclude<AppRoute, 'home'>;

const PRIVACY_PATHS = new Set([
  '/privacidade',
  '/politica-de-privacidade',
  '/privacy',
]);

const TERMS_PATHS = new Set([
  '/termos',
  '/termos-de-uso',
  '/terms',
]);

function normalizePath(raw: string): string {
  const trimmed = raw.trim().toLowerCase().replace(/^#/, '');
  if (!trimmed || trimmed === '/') return '/';
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeadingSlash.replace(/\/+$/, '');
}

export function parseAppRoute(pathname: string, hash = ''): AppRoute {
  const normalizedPath = normalizePath(pathname);
  if (PRIVACY_PATHS.has(normalizedPath)) return 'privacidade';
  if (TERMS_PATHS.has(normalizedPath)) return 'termos';

  if (hash) {
    const normalizedHash = normalizePath(hash);
    if (PRIVACY_PATHS.has(normalizedHash)) return 'privacidade';
    if (TERMS_PATHS.has(normalizedHash)) return 'termos';
  }

  return 'home';
}

export function getRoutePath(route: AppRoute): string {
  if (route === 'privacidade') return '/privacidade';
  if (route === 'termos') return '/termos';
  return '/';
}

export function getRouteTitle(route: AppRoute): string {
  if (route === 'privacidade') {
    return 'Política de Privacidade — Agência KemaLab';
  }
  if (route === 'termos') {
    return 'Termos de Uso — Agência KemaLab';
  }
  return 'Agência KemaLab — Sites Institucionais, Landing Pages, Automação & CRM';
}
