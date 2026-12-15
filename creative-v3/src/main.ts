import { catalog, type Variant, type Work } from './data/catalog';
import './styles/main.css';

const BASE = import.meta.env.BASE_URL;
const IMAGE_ROOT = '/M-Designer-portfolio-v3/assets/img/';
const translations: Record<'ar' | 'en', { all: string; showing: (shown: number, total: number) => string; formats: (count: number) => string; copied: string; copyFailed: string; details: string; viewFull: string }> = {
  ar: {
    all: 'الكل',
    showing: (shown, total) => `عرض ${shown} من ${total} عمل`,
    formats: (count) => count === 1 ? 'نسخة' : 'نسخ',
    copied: 'تم نسخ رابط العمل.',
    copyFailed: 'تعذر نسخ الرابط. يمكنك فتح صفحة العمل ومشاركة عنوانها.',
    details: 'تفاصيل العمل',
    viewFull: 'صفحة العمل',
  },
  en: {
    all: 'All',
    showing: (shown, total) => `Showing ${shown} of ${total} projects`,
    formats: (count) => count === 1 ? 'format' : 'formats',
    copied: 'Project link copied.',
    copyFailed: 'Could not copy the link. Open the project page to share its address.',
    details: 'Project details',
    viewFull: 'Project page',
  },
};

let language: 'ar' | 'en' = 'ar';
try {
  const stored = localStorage.getItem('m-designer-v3-language');
  if (stored === 'ar' || stored === 'en') language = stored;
} catch { /* Storage can be unavailable in a private browsing context. */ }

function applyLanguage(next: 'ar' | 'en') {
  language = next;
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll<HTMLElement>('.lang-copy').forEach((element) => {
    const value = element.dataset[language];
    if (value !== undefined) element.textContent = value;
  });
  document.querySelectorAll<HTMLImageElement>('[data-alt-ar][data-alt-en]').forEach((image) => {
    image.alt = language === 'ar' ? image.dataset.altAr ?? '' : image.dataset.altEn ?? '';
  });
  document.querySelectorAll<HTMLElement>('[data-aria-ar][data-aria-en]').forEach((element) => {
    element.setAttribute('aria-label', language === 'ar' ? element.dataset.ariaAr ?? '' : element.dataset.ariaEn ?? '');
  });
  const search = document.querySelector<HTMLInputElement>('#work-search');
  if (search) search.placeholder = search.dataset[`placeholder${language === 'ar' ? 'Ar' : 'En'}`] ?? '';
  const brandAll = document.querySelector<HTMLOptionElement>('#brand-filter option[value="all"]');
  document.querySelectorAll<HTMLOptionElement>('#brand-filter option[data-label-ar][data-label-en]').forEach((option) => {
    option.textContent = language === 'ar' ? option.dataset.labelAr ?? '' : option.dataset.labelEn ?? '';
  });
  const toggle = document.querySelector<HTMLButtonElement>('[data-language-toggle]');
  if (toggle) {
    toggle.textContent = language === 'ar' ? 'EN' : 'عربي';
    toggle.setAttribute('aria-label', language === 'ar' ? 'EN — Switch to English' : 'عربي — التبديل إلى العربية');
    toggle.lang = language === 'ar' ? 'en' : 'ar';
  }
  updateMetadata();
  try { localStorage.setItem('m-designer-v3-language', language); } catch { /* The page remains usable without persistence. */ }
  updateResults();
}

function updateMetadata() {
  const view = document.querySelector<HTMLElement>('#main-content')?.dataset.view ?? 'home';
  const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  let title = language === 'ar' ? 'محمد المصري — مصمم جرافيك | M DESIGNER' : 'Muhammad Al-Masri — Graphic Designer | M DESIGNER';
  let summary = language === 'ar'
    ? `محمد المصري — مصمم جرافيك وإعلانات سوشيال ميديا في مكة المكرمة. ${catalog.meta.totalWorks} عملًا و${catalog.meta.versions} نسخة متاحة.`
    : `Muhammad Al-Masri — graphic designer creating Arabic social advertising in Makkah. ${catalog.meta.totalWorks} projects and ${catalog.meta.versions} available formats.`;
  if (view === 'cv') {
    title = language === 'ar' ? 'السيرة الذاتية — محمد المصري | M DESIGNER' : 'Résumé — Muhammad Al-Masri | M DESIGNER';
    summary = language === 'ar' ? 'السيرة الذاتية لمحمد المصري، مصمم جرافيك وإعلانات سوشيال ميديا في مكة المكرمة.' : 'Résumé of Muhammad Al-Masri, graphic designer and social media creative in Makkah, Saudi Arabia.';
  }
  if (view === 'project') {
    const id = window.location.pathname.match(/\/work\/([a-z0-9-]+)\/?$/)?.[1];
    const work = catalog.works.find((item) => item.id === id);
    if (work) {
      title = `${work.brand[language]} — ${work.tag[language]} | M DESIGNER`;
      summary = language === 'ar'
        ? `${work.brand.ar}: ${work.tag.ar}. ${work.imgs.length} نسخة متاحة من أعمال محمد المصري.`
        : `${work.brand.en}: ${work.tag.en}. ${work.imgs.length} ${translations[language].formats(work.imgs.length)} from Muhammad Al-Masri’s portfolio.`;
    }
  }
  document.title = title;
  if (description) description.content = summary;
}

function normalized(value: string) {
  return value.trim().toLocaleLowerCase(language).normalize('NFKC');
}

function updateResults() {
  const cards = [...document.querySelectorAll<HTMLElement>('#work-grid [data-work-card]')];
  const search = normalized(document.querySelector<HTMLInputElement>('#work-search')?.value ?? '');
  const brand = document.querySelector<HTMLSelectElement>('#brand-filter')?.value ?? 'all';
  const category = document.querySelector<HTMLElement>('.filter-chip.is-active')?.dataset.categoryFilter ?? 'all';
  let shown = 0;
  for (const card of cards) {
    const matches = (!search || normalized(card.dataset.search ?? '').includes(search))
      && (brand === 'all' || card.dataset.brand === brand)
      && (category === 'all' || card.dataset.category === category);
    card.hidden = !matches;
    if (matches) shown += 1;
  }
  document.querySelectorAll<HTMLElement>('[data-work-count]').forEach((node) => { node.textContent = String(shown); });
  const status = document.querySelector<HTMLElement>('#results-status');
  if (status) {
    const message = translations[language].showing(shown, catalog.meta.totalWorks);
    status.replaceChildren(Object.assign(document.createElement('span'), { className: 'lang-copy', textContent: message }));
  }
  const empty = document.querySelector<HTMLElement>('#empty-state');
  if (empty) empty.hidden = shown !== 0;
  const grid = document.querySelector<HTMLElement>('#work-grid');
  if (grid) grid.hidden = shown === 0;
}

document.querySelectorAll<HTMLButtonElement>('[data-language-toggle]').forEach((button) => {
  button.addEventListener('click', () => applyLanguage(language === 'ar' ? 'en' : 'ar'));
});
document.querySelector<HTMLInputElement>('#work-search')?.addEventListener('input', updateResults);
document.querySelector<HTMLSelectElement>('#brand-filter')?.addEventListener('change', updateResults);
document.querySelectorAll<HTMLButtonElement>('[data-category-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-category-filter]').forEach((candidate) => {
      candidate.classList.toggle('is-active', candidate === button);
      candidate.setAttribute('aria-pressed', String(candidate === button));
    });
    updateResults();
  });
});
document.querySelector<HTMLButtonElement>('[data-reset-filters]')?.addEventListener('click', () => {
  const search = document.querySelector<HTMLInputElement>('#work-search');
  if (search) search.value = '';
  const brand = document.querySelector<HTMLSelectElement>('#brand-filter');
  if (brand) brand.value = 'all';
  document.querySelector<HTMLButtonElement>('[data-category-filter="all"]')?.click();
  search?.focus();
});
document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    document.querySelector<HTMLInputElement>('#work-search')?.focus();
  }
});
document.querySelector<HTMLButtonElement>('[data-print]')?.addEventListener('click', () => window.print());
document.querySelectorAll<HTMLElement>('[data-year]').forEach((node) => { node.textContent = String(new Date().getFullYear()); });

const dialog = document.querySelector<HTMLDialogElement>('[data-work-dialog]');
const toast = document.querySelector<HTMLElement>('[data-toast]');
let toastTimer = 0;
let currentWork: Work | undefined;
let currentVariant = 0;
let previousFocus: HTMLElement | null = null;

function showToast(message: string) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2500);
}

function imageFor(work: Work, variant: Variant, full = false) {
  const stem = variant.stem;
  const alt = language === 'ar'
    ? `${work.brand.ar} — ${work.tag.ar}، تصميم إعلاني ${variant.orient === 'portrait' ? 'طولي' : variant.orient === 'landscape' ? 'عرضي' : 'مربع'}`
    : `${work.brand.en} — ${work.tag.en}, ${variant.orient} advertising artwork`;
  const webp = full ? `${IMAGE_ROOT}${stem}.webp` : `${IMAGE_ROOT}${stem}-thumb.webp`;
  const jpg = full ? `${IMAGE_ROOT}${stem}.jpg` : `${IMAGE_ROOT}${stem}-thumb.jpg`;
  const dimensions = full ? `${variant.fw}" height="${variant.fh}` : `${variant.tw}" height="${variant.th}`;
  return `<picture><source type="image/webp" srcset="${webp}"><img src="${jpg}" width="${dimensions}" alt="${escapeHtml(alt)}" decoding="async"></picture>`;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);
}

function viewerMarkup(work: Work) {
  const variant = work.imgs[currentVariant] ?? work.imgs[0];
  const category = catalog.cats[work.cat];
  return `<div class="dialog-content">
    <header class="dialog-top"><div><p>${escapeHtml(category?.[language] ?? work.cat)} · ${work.year}</p><h2 id="dialog-title">${escapeHtml(work.brand[language])}</h2></div>
      <div class="dialog-controls"><button class="icon-button" type="button" data-dialog-prev aria-label="${language === 'ar' ? 'العمل السابق' : 'Previous project'}"><span aria-hidden="true">‹</span></button><button class="icon-button" type="button" data-dialog-next aria-label="${language === 'ar' ? 'العمل التالي' : 'Next project'}"><span aria-hidden="true">›</span></button><button class="icon-button" type="button" data-dialog-close aria-label="${language === 'ar' ? 'إغلاق العارض' : 'Close viewer'}"><span aria-hidden="true">×</span></button></div>
    </header>
    <div class="dialog-body"><figure class="dialog-image">${imageFor(work, variant, true)}</figure>
      <aside class="dialog-aside"><p class="work-card__brand">${escapeHtml(category?.[language] ?? work.cat)} · ${work.imgs.length} ${escapeHtml(translations[language].formats(work.imgs.length))}</p><h3>${escapeHtml(work.tag[language])}</h3>
        <div class="dialog-variants" role="group" aria-label="${language === 'ar' ? 'نسخ التصميم' : 'Project formats'}">${work.imgs.map((item, index) => `<button class="dialog-variant" type="button" data-dialog-variant="${index}" aria-pressed="${index === currentVariant}">${imageFor(work, item)}<span>${escapeHtml(item.orient)}<br>${escapeHtml(item.orig)}</span></button>`).join('')}</div>
        <div class="dialog-actions"><a class="button button--quiet" href="${BASE}work/${encodeURIComponent(work.id)}/">${escapeHtml(translations[language].viewFull)} ↗</a><button class="button button--quiet" type="button" data-copy-link>${language === 'ar' ? 'نسخ رابط العمل' : 'Copy project link'} ↗</button>${work.behance ? `<a class="button button--quiet" href="${escapeHtml(work.behance)}" target="_blank" rel="noopener noreferrer">Behance ↗</a>` : ''}</div>
      </aside></div></div>`;
}

function renderViewer() {
  if (!dialog || !currentWork) return;
  dialog.innerHTML = viewerMarkup(currentWork);
}

function openViewer(id: string, variantIndex = 0, trigger: HTMLElement | null = document.activeElement as HTMLElement | null) {
  if (!dialog) return;
  const work = catalog.works.find((item) => item.id === id);
  if (!work) return;
  currentWork = work;
  currentVariant = Math.min(Math.max(variantIndex, 0), work.imgs.length - 1);
  previousFocus = trigger;
  renderViewer();
  if (!dialog.open) dialog.showModal();
  dialog.querySelector<HTMLButtonElement>('[data-dialog-close]')?.focus();
}

function changeWork(step: number) {
  if (!currentWork) return;
  const index = catalog.works.findIndex((work) => work.id === currentWork?.id);
  const nextIndex = (index + step + catalog.works.length) % catalog.works.length;
  currentWork = catalog.works[nextIndex];
  currentVariant = 0;
  renderViewer();
  dialog?.querySelector<HTMLButtonElement>('[data-dialog-close]')?.focus();
}

document.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const preview = target.closest<HTMLElement>('[data-preview]');
  if (preview) {
    event.preventDefault();
    openViewer(preview.dataset.preview ?? '', Number(preview.dataset.variant ?? 0), preview);
    return;
  }
  if (target.closest('[data-dialog-close]')) { dialog?.close(); return; }
  if (target.closest('[data-dialog-prev]')) { changeWork(-1); return; }
  if (target.closest('[data-dialog-next]')) { changeWork(1); return; }
  const variant = target.closest<HTMLElement>('[data-dialog-variant]');
  if (variant && currentWork) {
    currentVariant = Number(variant.dataset.dialogVariant ?? 0);
    renderViewer();
    dialog?.querySelector<HTMLElement>(`[data-dialog-variant="${currentVariant}"]`)?.focus();
    return;
  }
  if (target.closest('[data-copy-link]') && currentWork) {
    const link = new URL(`work/${encodeURIComponent(currentWork.id)}/`, new URL(BASE, window.location.origin)).href;
    const write = navigator.clipboard?.writeText;
    if (write) {
      void write.call(navigator.clipboard, link).then(() => showToast(translations[language].copied)).catch(() => showToast(translations[language].copyFailed));
    } else {
      const field = document.createElement('textarea');
      field.value = link;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.append(field);
      field.select();
      const copied = document.execCommand('copy');
      field.remove();
      showToast(copied ? translations[language].copied : translations[language].copyFailed);
    }
    return;
  }
  if (target === dialog) dialog?.close();
});

dialog?.addEventListener('close', () => {
  currentWork = undefined;
  previousFocus?.focus();
});
dialog?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') { event.preventDefault(); changeWork(language === 'ar' ? 1 : -1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); changeWork(language === 'ar' ? -1 : 1); }
});

document.documentElement.dataset.view = document.querySelector<HTMLElement>('#main-content')?.dataset.view ?? 'home';
applyLanguage(language);

const sceneHost = document.querySelector<HTMLElement>('[data-scene-host]');
if (sceneHost) {
  const startScene = () => {
    void import('./scene/world').then(({ mountHeroWorld }) => mountHeroWorld({
      host: sceneHost,
      base: BASE,
      imageRoot: IMAGE_ROOT,
      featured: [...catalog.works].sort((a, b) => b.year - a.year).slice(0, 2),
    })).catch(() => {
      const canvas = sceneHost.querySelector<HTMLCanvasElement>('[data-scene-canvas]');
      canvas?.classList.remove('is-ready');
    });
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { observer.disconnect(); startScene(); }
    }, { rootMargin: '160px' });
    observer.observe(sceneHost);
  } else startScene();
}

updateResults();
