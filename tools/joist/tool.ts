import type { Tool } from '../tool';

export const joist = {
  dir: 'joist',
  name: 'Joist',
  url: 'https://joist-orm.io',
  color: '#ff922e',
  logo: 'https://joist-orm.io/favicon.svg',
  open: {
    pg: async (url) => (await import('./client')).openPg(url),
  },
  // Joist generates `entities/` from the database, so the definition and rename checks skip it.
  orm: { pkg: 'joist-orm', definitions: {} },
} satisfies Tool;
