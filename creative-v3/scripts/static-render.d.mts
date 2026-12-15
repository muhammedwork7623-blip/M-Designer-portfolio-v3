import type { Catalog, Work } from '../src/data/catalog.js';

export function renderHome(catalog: Catalog): string;
export function renderProject(catalog: Catalog, work: Work): string;
export function renderCv(catalog: Catalog): string;
export function pageMeta(work: Work): { title: string; description: string };
