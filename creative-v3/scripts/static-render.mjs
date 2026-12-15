const BASE = '/M-Designer-portfolio-v3/creative-v3/';
const IMAGE_ROOT = '/M-Designer-portfolio-v3/assets/img/';
const LOGO = `${BASE}brand/logo-mark.webp`;

export const esc = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

const text = (ar, en, className = '') => `<span class="lang-copy${className ? ` ${className}` : ''}" data-ar="${esc(ar)}" data-en="${esc(en)}">${esc(ar)}</span>`;
const altText = (work, variant) => ({
  ar: `${work.brand.ar} — ${work.tag.ar}، تصميم إعلاني ${variant.orient === 'portrait' ? 'طولي' : variant.orient === 'landscape' ? 'عرضي' : 'مربع'}`,
  en: `${work.brand.en} — ${work.tag.en}, ${variant.orient} advertising artwork`,
});

function imageMarkup(work, variant, { full = false, eager = false, index = 0 } = {}) {
  const alt = altText(work, variant);
  const image = full ? `${variant.stem}.jpg` : `${variant.stem}-thumb.jpg`;
  const webp = full ? `${variant.stem}.webp` : `${variant.stem}-thumb.webp`;
  const webpSrcset = full
    ? `${IMAGE_ROOT}${variant.stem}.webp 1720w`
    : `${IMAGE_ROOT}${variant.stem}-thumb.webp 720w, ${IMAGE_ROOT}${variant.stem}.webp 1720w`;
  const sizes = full ? 'min(90vw, 1360px)' : '(min-width: 1280px) 30vw, (min-width: 700px) 46vw, 94vw';
  return `<picture>
      <source type="image/webp" srcset="${webpSrcset}" sizes="${sizes}">
      <img src="${IMAGE_ROOT}${image}" data-fallback-src="${IMAGE_ROOT}${image}" width="${full ? variant.fw : variant.tw}" height="${full ? variant.fh : variant.th}" alt="${esc(alt.ar)}" data-alt-ar="${esc(alt.ar)}" data-alt-en="${esc(alt.en)}" ${eager || index < 2 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
    </picture>`;
}

export function renderWorkCard(work, cats, options = {}) {
  const first = work.imgs[0];
  const category = cats[work.cat] ?? { ar: work.cat, en: work.cat };
  const search = [work.brand.ar, work.brand.en, work.tag.ar, work.tag.en, category.ar, category.en, work.id, work.year].join(' ');
  return `<article class="work-card${options.featured ? ' work-card--featured' : ''}" data-work-card data-work-id="${esc(work.id)}" data-brand="${esc(work.brand.en)}" data-category="${esc(work.cat)}" data-search="${esc(search)}">
    <a class="work-card__image" href="${BASE}work/${esc(work.id)}/">
      <span class="work-card__index" aria-hidden="true">${String(work.year).slice(-2)}</span>
      ${imageMarkup(work, first, { eager: options.featured, index: options.index ?? 4 })}
    </a>
    <div class="work-card__body">
      <div class="work-card__copy"><p class="work-card__brand">${text(work.brand.ar, work.brand.en)}</p><h3><a href="${BASE}work/${esc(work.id)}/">${text(work.tag.ar, work.tag.en)}</a></h3>
        <p class="work-card__meta">${text(category.ar, category.en)} <span aria-hidden="true">·</span> ${work.year} <span aria-hidden="true">·</span> ${work.imgs.length} ${text('نسخة', work.imgs.length === 1 ? 'format' : 'formats')}</p>
      </div>
      <button class="icon-button work-card__preview" type="button" data-preview="${esc(work.id)}" aria-label="${esc(`معاينة ${work.brand.ar}: ${work.tag.ar}`)}" data-aria-ar="${esc(`معاينة ${work.brand.ar}: ${work.tag.ar}`)}" data-aria-en="${esc(`Quick view ${work.brand.en}: ${work.tag.en}`)}" title="Quick view"><span aria-hidden="true">↗</span></button>
    </div>
  </article>`;
}

function renderStats(catalog) {
  return `<dl class="stats" aria-label="Portfolio facts">
    <div><dt>${text('تصميمًا', 'designs')}</dt><dd>${catalog.meta.totalWorks}</dd></div>
    <div><dt>${text('نسخة جاهزة للنشر', 'published formats')}</dt><dd>${catalog.meta.versions}</dd></div>
    <div><dt>${text('علامة عميل', 'client brands')}</dt><dd>${catalog.meta.clients}</dd></div>
  </dl>`;
}

function renderHero(catalog) {
  const featured = [...catalog.works].sort((a, b) => b.year - a.year).slice(0, 3);
  return `<section class="hero section-shell" id="top" aria-labelledby="hero-title">
    <div class="hero__copy">
      <p class="eyebrow"><span class="eyebrow__dot" aria-hidden="true"></span>${text('محمد المصري · مصمم جرافيك · مكة المكرمة', 'Muhammad Al-Masri · Graphic designer · Makkah')}</p>
      <h1 id="hero-title"><span class="lang-copy" data-ar="تصميم يوقف" data-en="Design that earns">تصميم يوقف</span> <span class="hero__accent lang-copy" data-ar="التمرير." data-en="a pause.">التمرير.</span></h1>
      <p class="hero__lede">${text('أصمّم إعلانات سوشيال ميديا بالعربي للعلامات التجارية في السعودية، مع عناية بالتايبوغرافي والصورة وتناسق الحملة.', 'I create Arabic social media campaigns for Saudi brands, with care for typography, imagery and campaign consistency.')}</p>
      <div class="hero__actions"><a class="button button--primary" href="#work">${text('شاهد الأعمال', 'Explore the work')} <span aria-hidden="true">↘</span></a><a class="button button--quiet" href="${BASE}cv/">${text('السيرة الذاتية', 'Résumé')}</a></div>
      ${renderStats(catalog)}
    </div>
    <div class="hero__visual" data-scene-host aria-label="مشهد ثلاثي الأبعاد حول علامة M" data-aria-ar="مشهد ثلاثي الأبعاد حول علامة M" data-aria-en="A 3D gallery built around the M mark">
      <canvas class="hero__canvas" data-scene-canvas aria-hidden="true"></canvas>
      <div class="scene-fallback" data-scene-fallback aria-hidden="true">
        <div class="scene-fallback__halo"></div><div class="scene-fallback__mark"><img src="${LOGO}" width="1024" height="1024" alt=""></div>
        ${featured.slice(0, 2).map((work, i) => `<div class="scene-fallback__art scene-fallback__art--${i + 1}">${imageMarkup(work, work.imgs[0], { eager: true, index: i })}</div>`).join('')}
        <span class="scene-fallback__label">M&nbsp; / &nbsp;SELECTED WORK</span>
      </div>
      <span class="scene-caption">${text('عالم بصري حول علامة M', 'A visual world around the M mark')}</span>
    </div>
    <a class="hero__scroll" href="#selected"><span>${text('اكتشف الأعمال', 'Scroll to explore')}</span><span aria-hidden="true">↓</span></a>
  </section>`;
}

function renderCategories(catalog) {
  const counts = Object.fromEntries(Object.keys(catalog.cats).map((key) => [key, catalog.works.filter((work) => work.cat === key).length]));
  return `<div class="category-list" role="group" aria-label="تصفية الأعمال حسب المجال" data-aria-ar="تصفية الأعمال حسب المجال" data-aria-en="Filter projects by discipline">
    <button class="filter-chip is-active" type="button" data-category-filter="all" aria-pressed="true">${text('الكل', 'All')}<span>${catalog.works.length}</span></button>
    ${Object.entries(catalog.cats).map(([key, label]) => `<button class="filter-chip" type="button" data-category-filter="${esc(key)}" aria-pressed="false">${text(label.ar, label.en)}<span>${counts[key]}</span></button>`).join('')}
  </div>`;
}

export function renderHome(catalog) {
  const brands = [...new Map(catalog.works.filter((work) => work.brand.en !== 'Self-initiated').map((work) => [work.brand.en, work.brand])).values()].sort((a, b) => a.en.localeCompare(b.en));
  const featured = [...catalog.works].sort((a, b) => b.year - a.year).slice(0, 3);
  return `${renderHero(catalog)}
    <section class="selected section-shell" id="selected" aria-labelledby="selected-title">
      <div class="section-heading"><div><p class="section-kicker">01 / ${text('مختارات', 'SELECTED')}</p><h2 id="selected-title">${text('أعمال تستحق التوقّف.', 'Work worth a closer look.')}</h2></div><a class="text-link" href="#work">${text('كل الأعمال', 'All work')} <span aria-hidden="true">↘</span></a></div>
      <div class="selected-grid">${featured.map((work, i) => renderWorkCard(work, catalog.cats, { featured: true, index: i })).join('')}</div>
      <p class="client-note">${text('نماذج من أعمال أُنجزت لعلامات مختلفة. تظهر أسماء العلامات للتعريف بالعمل فقط.', 'Selected work made for a range of brands. Brand names identify the work only.')}</p>
      <div class="client-rail" aria-label="علامات العملاء" data-aria-ar="علامات العملاء" data-aria-en="Client brands">${brands.slice(0, 12).map((brand) => `<span>${text(brand.ar, brand.en)}</span>`).join('')}</div>
    </section>
    <section class="work-section" id="work" aria-labelledby="work-title"><div class="section-shell">
      <div class="section-heading section-heading--work"><div><p class="section-kicker">02 / ${text('المعرض', 'THE ARCHIVE')}</p><h2 id="work-title">${text('كل الأعمال، بوضوح.', 'The full portfolio, in focus.')}</h2><p class="section-lede">${text('ابحث باسم العلامة أو الفكرة، ثم صفّ حسب المجال. افتح أي عمل لمشاهدة المقاسات والنسخ كاملة.', 'Search by brand or idea, then filter by field. Open any project to see every available format.')}</p></div><p class="work-total"><strong data-work-count>${catalog.works.length}</strong><span>${text('عملًا', 'projects')}</span></p></div>
      <div class="catalog-tools"><label class="search-field"><span class="sr-only">${text('ابحث في الأعمال', 'Search the portfolio')}</span><span class="search-field__icon" aria-hidden="true">⌕</span><input type="search" id="work-search" placeholder="ابحث باسم العلامة أو فكرة العمل…" data-placeholder-ar="ابحث باسم العلامة أو فكرة العمل…" data-placeholder-en="Search by brand or project idea…" autocomplete="off"><kbd>Ctrl K</kbd></label>
        <label class="brand-select"><span class="sr-only">${text('فلترة حسب العلامة', 'Filter by client')}</span><select id="brand-filter"><option value="all" data-label-ar="كل العلامات" data-label-en="All clients">كل العلامات</option>${brands.map((brand) => `<option value="${esc(brand.en)}" data-label-ar="${esc(brand.ar)}" data-label-en="${esc(brand.en)}">${esc(brand.ar)}</option>`).join('')}</select></label>
      </div>
      ${renderCategories(catalog)}
      <p class="results-status" id="results-status" aria-live="polite" aria-atomic="true">${text(`عرض ${catalog.works.length} من ${catalog.works.length} عمل`, `Showing ${catalog.works.length} of ${catalog.works.length} projects`)}</p>
      <div class="work-grid" id="work-grid">${catalog.works.map((work, i) => renderWorkCard(work, catalog.cats, { index: i })).join('')}</div>
      <div class="empty-state" id="empty-state" hidden><span aria-hidden="true">⌕</span><h3>${text('لم نعثر على نتيجة.', 'No matching work.')}</h3><p>${text('جرّب كلمة أخرى أو أعد ضبط عوامل التصفية.', 'Try another term or reset your filters.')}</p><button class="button button--quiet" type="button" data-reset-filters>${text('إعادة التصفية', 'Reset filters')}</button></div>
    </div></section>
    <section class="approach section-shell" id="approach" aria-labelledby="approach-title">
      <div class="section-heading"><div><p class="section-kicker">03 / ${text('ما أقدّمه', 'WHAT I DO')}</p><h2 id="approach-title">${text('الفكرة تصل قبل الزخرفة.', 'Make the idea land first.')}</h2><p class="section-lede">${text('تركيزي هو الإعلان الاجتماعي العربي: رسالة واضحة، صورة منتج دقيقة، ونظام بصري متماسك من مقاس إلى آخر.', 'My focus is Arabic social advertising: a clear message, considered product imagery, and a consistent system across formats.')}</p></div></div>
      <div class="service-grid"><article class="service-card"><span>01</span><h3>${text('إعلانات التواصل', 'Social campaigns')}</h3><p>${text('تصميم إعلانات جاهزة للنشر للعلامات في الأغذية والمطاعم والتجزئة وغيرها.', 'Publish-ready creative for brands across food, restaurants, retail and more.')}</p></article><article class="service-card"><span>02</span><h3>${text('تايبوغرافي عربي', 'Arabic typography')}</h3><p>${text('صياغة وترتيب بصري يجعل العنوان العربي واضحًا على الشاشة.', 'Arabic headlines shaped for clarity and hierarchy on screen.')}</p></article><article class="service-card"><span>03</span><h3>${text('نسخ الحملة', 'Campaign formats')}</h3><p>${text('ربط النسخ المتاحة ضمن العمل الواحد مع الحفاظ على الفكرة والتكوين.', 'Keeping available campaign formats connected to one visual idea.')}</p></article></div>
    </section>
    <section class="about-section" id="about"><div class="section-shell about-grid"><div><p class="section-kicker">04 / ${text('عن المصمم', 'ABOUT')}</p><h2>${text('أنا محمد المصري.', 'I’m Muhammad Al-Masri.')}</h2></div><div class="about-copy"><p>${text('مصمم جرافيك في مكة المكرمة، أعمل على إعلانات السوشيال ميديا للعلامات السعودية. أستخدم فوتوشوب وإليستريتور، وأحرر الفيديو الإعلاني على CapCut.', 'A graphic designer based in Makkah, creating social advertising for Saudi brands. My tools include Photoshop and Illustrator, with advertising video editing in CapCut.')}</p><p>${text('أعرض هنا الأعمال المنشورة ونسخها المتاحة كما هي في أرشيف المشروع. بيانات الأعداد مأخوذة من الكتالوج الحالي.', 'This archive presents the published work and available formats as they appear in the current project catalogue. Counts come directly from that source.')}</p><a class="text-link" href="${BASE}cv/">${text('اقرأ السيرة الكاملة', 'Read the full résumé')} <span aria-hidden="true">↗</span></a></div></div></section>
    <section class="contact-section section-shell" id="contact" aria-labelledby="contact-title"><div class="contact-card"><div><p class="section-kicker">05 / ${text('التواصل', 'CONTACT')}</p><h2 id="contact-title">${text('هل لديك مشروع؟', 'Have a project in mind?')}</h2><p>${text('يسعدني مناقشة تعاون أو فرصة عمل.', 'I’m open to discussing a project or an opportunity.')}</p></div><div class="contact-actions"><a class="button button--white" href="mailto:muhammedwork7623@gmail.com">${text('راسلني بالبريد', 'Email me')} <span aria-hidden="true">↗</span></a><a class="contact-secondary" href="https://www.behance.net/M_Designer_Original" target="_blank" rel="noopener noreferrer">Behance <span aria-hidden="true">↗</span></a></div></div></section>`;
}

export function renderProject(catalog, work) {
  const index = catalog.works.findIndex((item) => item.id === work.id);
  const previous = catalog.works[(index - 1 + catalog.works.length) % catalog.works.length];
  const next = catalog.works[(index + 1) % catalog.works.length];
  const category = catalog.cats[work.cat] ?? { ar: work.cat, en: work.cat };
  return `<article class="project-page section-shell" data-project-page data-project-id="${esc(work.id)}">
    <nav class="breadcrumbs" aria-label="مسار التنقل" data-aria-ar="مسار التنقل" data-aria-en="Breadcrumb"><a href="${BASE}">${text('الرئيسية', 'Home')}</a><span aria-hidden="true">/</span><a href="${BASE}#work">${text('الأعمال', 'Work')}</a><span aria-hidden="true">/</span><span>${esc(work.brand.ar)}</span></nav>
    <header class="project-header"><div><p class="section-kicker">${esc(category.en)} / ${work.year}</p><h1>${text(work.brand.ar, work.brand.en)}</h1><p class="project-tag">${text(work.tag.ar, work.tag.en)}</p></div><button class="button button--quiet" type="button" data-preview="${esc(work.id)}">${text('افتح العارض', 'Open viewer')} <span aria-hidden="true">↗</span></button></header>
    <div class="project-variants">${work.imgs.map((variant, i) => `<figure class="project-variant"><button class="project-variant__image" type="button" data-preview="${esc(work.id)}" data-variant="${i}">${imageMarkup(work, variant, { full: true, index: i })}<span aria-hidden="true">⤢</span></button><figcaption><span>${text(variant.orient === 'portrait' ? 'طولي' : variant.orient === 'landscape' ? 'عرضي' : 'مربع', variant.orient)}</span><span>${esc(variant.orig)}</span></figcaption></figure>`).join('')}</div>
    <div class="project-footer"><div><p class="work-card__brand">${text('تفاصيل العمل', 'PROJECT DETAILS')}</p><p>${text(category.ar, category.en)} · ${work.year} · ${work.imgs.length} ${text('نسخة متاحة', work.imgs.length === 1 ? 'available format' : 'available formats')}</p>${work.behance ? `<a class="text-link" href="${esc(work.behance)}" target="_blank" rel="noopener noreferrer">Behance <span aria-hidden="true">↗</span></a>` : ''}</div><div class="project-next"><a href="${BASE}work/${esc(previous.id)}/">← ${text('العمل السابق', 'Previous work')}<strong>${text(previous.brand.ar, previous.brand.en)}</strong></a><a href="${BASE}work/${esc(next.id)}/">${text('العمل التالي', 'Next work')} →<strong>${text(next.brand.ar, next.brand.en)}</strong></a></div></div>
    <p class="client-note">${text('اسم العلامة وعناصرها البصرية تظهر للتعريف بعمل التصميم فقط.', 'Brand names and marks appear only to identify the design work.')}</p>
  </article>`;
}

export function renderCv(catalog) {
  return `<article class="cv-page section-shell"><nav class="breadcrumbs" aria-label="مسار التنقل" data-aria-ar="مسار التنقل" data-aria-en="Breadcrumb"><a href="${BASE}">${text('الرئيسية', 'Home')}</a><span aria-hidden="true">/</span><span>${text('السيرة الذاتية', 'Résumé')}</span></nav>
    <header class="cv-header"><div><p class="section-kicker">M DESIGNER / CV</p><h1>${text('محمد المصري', 'Muhammad Al-Masri')}</h1><p>${text('مصمم جرافيك وإعلانات سوشيال ميديا · مكة المكرمة، السعودية', 'Graphic designer & social media creative · Makkah, Saudi Arabia')}</p><div class="cv-links"><a href="mailto:muhammedwork7623@gmail.com">muhammedwork7623@gmail.com</a><a href="https://www.behance.net/M_Designer_Original" target="_blank" rel="noopener noreferrer">Behance ↗</a></div></div><button class="button button--primary no-print" type="button" data-print>${text('طباعة / حفظ PDF', 'Print / Save as PDF')} <span aria-hidden="true">⤓</span></button></header>
    <section class="cv-block"><h2>${text('نبذة', 'Profile')}</h2><p>${text(`مصمم جرافيك مستقل متخصص في الإعلانات الرقمية العربية. أعمل على التكوين، التايبوغرافي، تركيب صور المنتجات، وتكييف العمل للمقاسات المتاحة. يتضمن أرشيفي الحالي ${catalog.meta.totalWorks} تصميمًا و${catalog.meta.versions} نسخة منشورة لـ${catalog.meta.clients} علامة عميل.`, `Freelance graphic designer focused on Arabic digital advertising. My practice includes composition, typography, product-image compositing, and adapting designs to available formats. The current archive contains ${catalog.meta.totalWorks} designs and ${catalog.meta.versions} published formats for ${catalog.meta.clients} client brands.`)}</p></section>
    <div class="cv-columns"><section class="cv-block"><h2>${text('المهارات', 'Skills')}</h2><ul><li>${text('تصميم إعلانات السوشيال ميديا', 'Social media advertising')}</li><li>${text('التايبوغرافي والتكوين العربي', 'Arabic typography and composition')}</li><li>${text('تركيب صور المنتجات والمعالجة', 'Product compositing and retouching')}</li><li>${text('تطوير نسخ الحملة', 'Campaign format adaptation')}</li><li>Adobe Photoshop · Adobe Illustrator · CapCut</li></ul></section><section class="cv-block"><h2>${text('الخبرة', 'Experience')}</h2><h3>${text('مصمم جرافيك مستقل', 'Freelance graphic designer')}</h3><p>${text('إعلانات السوشيال ميديا · 2022 — الآن', 'Social media advertising · 2022 — present')}</p><p>${text('بناء حملات بصرية وإنتاج أصول عربية جاهزة للنشر لقطاعات الأغذية والمطاعم والتجزئة والسياحة وغيرها.', 'Building visual campaigns and publish-ready Arabic creative across food, restaurants, retail, tourism and other sectors.')}</p><h3>${text('مشاريع هوية ومحتوى شخصية', 'Independent identity and content work')}</h3><p>${text('2021 — 2024', '2021 — 2024')}</p></section></div>
    <section class="cv-block cv-archive"><h2>${text('الأعمال المنشورة', 'Portfolio archive')}</h2><p>${text('تصفح كل مشروع ونسخه من المعرض.', 'Browse each project and its formats in the portfolio.')}</p><a class="button button--quiet no-print" href="${BASE}#work">${text('فتح المعرض', 'Open the portfolio')} ↗</a><p class="cv-stats">${catalog.meta.totalWorks} ${text('تصميمًا', 'designs')} · ${catalog.meta.versions} ${text('نسخة', 'formats')} · ${catalog.meta.clients} ${text('علامة عميل', 'client brands')}</p></section>
  </article>`;
}

export const pageMeta = (work) => ({
  title: `${work.brand.ar} — ${work.tag.ar} | M DESIGNER`,
  description: `${work.brand.ar}: ${work.tag.ar}. ${work.imgs.length} نسخة متاحة من أعمال محمد المصري.`,
});
