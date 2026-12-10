import type { Link, PortfolioContent } from './contentTypes';

/** Only http(s) and mailto are accepted as external destinations. */
export function isSafeUrl(url: string): boolean {
  try {
    const u = new URL(url);
    if (u.protocol === 'http:' || u.protocol === 'https:') return u.hostname.length > 0;
    if (u.protocol === 'mailto:') return u.pathname.includes('@');
    return false;
  } catch {
    return false;
  }
}

/** Photos live in public/photos/ and are referenced by a plain file name. */
export function isSafePhotoFile(file: string): boolean {
  return /^[A-Za-z0-9][A-Za-z0-9 _.-]*\.(jpe?g|png|webp)$/i.test(file) && !file.includes('..');
}

/** Base-aware URL, so photos load under a GitHub Pages project path too. */
export function photoUrl(file: string): string {
  return `${import.meta.env.BASE_URL}photos/${encodeURIComponent(file)}`;
}

export function safeLinks(links: Link[] | undefined): Link[] {
  return (links ?? []).filter((l) => l.label.trim() !== '' && isSafeUrl(l.url));
}

const nonEmpty = (v: unknown) => typeof v === 'string' && v.trim().length > 0;

/** Returns human-readable problems; an empty array means the content is valid. */
export function validateContent(c: PortfolioContent): string[] {
  const errors: string[] = [];
  const checkLinks = (where: string, links?: Link[]) =>
    (links ?? []).forEach((l, i) => {
      if (!nonEmpty(l.label)) errors.push(`${where}.links[${i}]: missing label`);
      if (!isSafeUrl(l.url)) errors.push(`${where}.links[${i}]: unsafe or invalid URL "${l.url}"`);
    });

  c.resources.forEach((r, i) => {
    if (!nonEmpty(r.label)) errors.push(`resources[${i}]: missing label`);
    if (r.url !== undefined && !isSafeUrl(r.url)) errors.push(`resources[${i}]: unsafe or invalid URL "${r.url}"`);
  });
  c.milestones.forEach((m, i) => {
    if (!nonEmpty(m.title)) errors.push(`milestones[${i}]: missing title`);
    if (m.evidence) checkLinks(`milestones[${i}].evidence`, [m.evidence]);
  });
  c.goals.items.forEach((g, i) => {
    if (!nonEmpty(g.title)) errors.push(`goals[${i}]: missing title`);
    if (g.period !== 'weekly' && g.period !== 'monthly') errors.push(`goals[${i}]: invalid period`);
    if (!['not-started', 'in-progress', 'done'].includes(g.status)) errors.push(`goals[${i}]: invalid status`);
  });
  c.books.forEach((b, i) => {
    if (!nonEmpty(b.title) || !nonEmpty(b.author)) errors.push(`books[${i}]: missing title or author`);
    if (!['read', 'reading', 'planned'].includes(b.status)) errors.push(`books[${i}]: invalid status`);
    if (b.rating) {
      const { value, scale } = b.rating;
      if (!(scale > 0) || !(value >= 0) || value > scale) errors.push(`books[${i}]: rating must be within 0..scale`);
      if (b.status !== 'read') errors.push(`books[${i}]: only read books can carry a rating`);
    }
  });
  c.subjects.forEach((s, i) => {
    if (!nonEmpty(s.name)) errors.push(`subjects[${i}]: missing name`);
    if (s.stat) {
      if (!(s.stat.scale > 0) || !(s.stat.value >= 0) || s.stat.value > s.stat.scale)
        errors.push(`subjects[${i}]: stat must be within 0..scale`);
      if (!nonEmpty(s.stat.criteria)) errors.push(`subjects[${i}]: stat needs transparent criteria`);
    }
  });
  c.extracurriculars.forEach((a, i) => {
    if (!nonEmpty(a.title)) errors.push(`extracurriculars[${i}]: missing title`);
    checkLinks(`extracurriculars[${i}]`, a.links);
    (a.photos ?? []).forEach((p, j) => {
      if (!isSafePhotoFile(p.file)) errors.push(`extracurriculars[${i}].photos[${j}]: use a plain .jpg/.png/.webp file name, got "${p.file}"`);
      if (!nonEmpty(p.caption)) errors.push(`extracurriculars[${i}].photos[${j}]: add a caption (it is also the alt text)`);
    });
  });
  for (const [key, list] of [
    ['internships', c.internships],
    ['workExperience', c.workExperience],
  ] as const) {
    list.forEach((e, i) => {
      if (!nonEmpty(e.title) || !nonEmpty(e.organization)) errors.push(`${key}[${i}]: missing title or organization`);
      checkLinks(`${key}[${i}]`, e.links);
    });
  }
  return errors;
}

/** Counts records still flagged as placeholders, for the release checklist. */
export function countPlaceholders(c: PortfolioContent): number {
  const lists: Array<Array<{ placeholder?: boolean }>> = [
    c.resources,
    c.milestones,
    c.goals.items,
    c.books,
    c.extracurriculars,
    c.internships,
    c.workExperience,
    c.subjects,
  ];
  return (
    lists.flat().filter((x) => x.placeholder).length +
    (c.owner.placeholder ? 1 : 0) +
    (c.easterEgg.placeholder ? 1 : 0)
  );
}
