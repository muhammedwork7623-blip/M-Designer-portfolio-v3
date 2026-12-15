export interface Variant {
  stem: string;
  tw: number;
  th: number;
  fw: number;
  fh: number;
  orient: string;
  year: number;
  orig: string;
}

export interface Work {
  id: string;
  brand: { ar: string; en: string };
  tag: { ar: string; en: string };
  cat: string;
  year: number;
  behance: string | null;
  imgs: Variant[];
}

export interface Catalog {
  meta: {
    sourceFiles: number;
    totalWorks: number;
    versions: number;
    brands: number;
    clients: number;
    published: string;
  };
  cats: Record<string, { ar: string; en: string }>;
  works: Work[];
}

// Generated from the protected, existing ../assets/js/data.js at dev/build time.
// This keeps V3's data derived from the repository's single source of truth.
import generated from './catalog.generated.json';

export const catalog = generated as Catalog;
