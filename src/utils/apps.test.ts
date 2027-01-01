import test from 'node:test';
import assert from 'node:assert/strict';
import { appsSeed } from '../data/appsSeed';
import {
  buildHashRoute,
  computePlatformStats,
  filterApps,
  formatDownloadsCount,
  formatPlatforms,
  formatRating,
  formatSizeMb,
  formatUpdatedAt,
  getAppInitial,
  getFeaturedApp,
  getFeaturedApps,
  getPublishedApps,
  isSafeHttpUrl,
  parseHashRoute,
  sanitizeAppDoc,
} from './apps';

test('appsSeed contains flagship apps and covers every category filter', () => {
  assert.equal(appsSeed.length, 6);
  assert.equal(appsSeed[0].nameAr, 'دكتور كاشير');
  assert.equal(appsSeed[1].nameAr, 'مصحف مرتل');
  const categories = new Set(appsSeed.map((app) => app.category));
  for (const required of ['محاسبة', 'تعليم', 'إسلامي', 'أدوات', 'أخرى']) {
    assert.ok(categories.has(required as never), `Missing category ${required}`);
  }
});

test('getFeaturedApps returns only published featured apps sorted by featuredOrder ascending with no fallback', () => {
  assert.equal(getFeaturedApp(appsSeed)?.id, 'doctor-cashier');
  assert.equal(getFeaturedApp([]), undefined);
  const noFlag = appsSeed.map((a) => ({ ...a, isFeatured: false }));
  assert.deepEqual(getFeaturedApps(noFlag), []);
  assert.equal(getFeaturedApp(noFlag), undefined);

  const ordered = getFeaturedApps([
    { ...appsSeed[0], id: 'third', isPublished: true, isFeatured: true, featuredOrder: 3 },
    { ...appsSeed[1], id: 'hidden-featured', isPublished: false, isFeatured: true, featuredOrder: 0 },
    { ...appsSeed[2], id: 'first', isPublished: true, isFeatured: true, featuredOrder: 1 },
    { ...appsSeed[3], id: 'unordered', isPublished: true, isFeatured: true },
    { ...appsSeed[4], id: 'second', isPublished: true, isFeatured: true, featuredOrder: 2 },
    { ...appsSeed[5], id: 'regular', isPublished: true, isFeatured: false, featuredOrder: 1 },
  ]);
  assert.deepEqual(
    ordered.map((a) => a.id),
    ['first', 'second', 'third', 'unordered'],
  );
});

test('filterApps filters by category, platform, and Arabic/English search query', () => {
  assert.equal(filterApps(appsSeed, '', 'الكل').length, appsSeed.length);
  assert.equal(filterApps(appsSeed, '', 'إسلامي').length, 1);
  assert.equal(filterApps(appsSeed, '', 'محاسبة').length, 2);
  assert.equal(filterApps(appsSeed, '', 'الكل', 'android').length, 3);
  assert.equal(filterApps(appsSeed, '', 'الكل', 'windows').length, 6);
  assert.equal(formatPlatforms(['windows', 'android']), 'ويندوز · أندرويد');
  assert.equal(filterApps(appsSeed, 'كاشير', 'الكل')[0].id, 'doctor-cashier');
  assert.equal(filterApps(appsSeed, 'mushaf', 'الكل')[0].id, 'mushaf-murattal');
  assert.equal(filterApps(appsSeed, 'كاشير', 'إسلامي').length, 0);
});

test('computePlatformStats counts published apps, downloads, and unique developers', () => {
  const stats = computePlatformStats([
    ...appsSeed,
    { ...appsSeed[0], id: 'hidden', isPublished: false, downloadsCount: 99999 },
  ]);
  assert.equal(stats.appsCount, 6);
  assert.equal(stats.developersCount, 4);
  assert.equal(stats.totalDownloads, 14820 + 22450 + 6340 + 9180 + 4910 + 8730);
});

test('formatting helpers render consistent numbers', () => {
  assert.equal(formatDownloadsCount(14820), '14,820');
  assert.equal(formatRating(4.9), '4.9');
  assert.equal(formatSizeMb(42.0), '42 ميجابايت');
  assert.equal(formatSizeMb(68.4), '68.4 ميجابايت');
  assert.equal(getAppInitial('دكتور كاشير'), 'د');
  assert.equal(getAppInitial('\u064Eمصحف'), 'م');
  assert.ok(formatUpdatedAt('2026-12-20').includes('2026'));
});

test('sanitizeAppDoc defaults optional metadata cleanly and blocks bad URLs', () => {
  const doc = sanitizeAppDoc('safe-app', {
    nameAr: 'تجربة',
    nameEn: 'Trial',
    taglineAr: 'وصف مختصر',
    descriptionAr: 'وصف كامل',
    features: ['ميزة ١', '', 'ميزة ٢'],
    version: '1.2.3',
    sizeMb: 25.5,
    updatedAt: '2026-12-20',
    iconUrl: 'javascript:bad()',
    downloadUrl: 'https://example.com/app.exe',
    isPublished: true,
  });
  assert.ok(doc);
  assert.equal(doc.iconUrl, '');
  assert.equal(doc.category, 'أخرى');
  assert.equal(doc.developerName, 'مطوّر عربي');
  assert.equal(doc.rating, 4.8);
  assert.equal(doc.downloadsCount, 0);
  assert.equal(doc.featuredOrder, undefined);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);

  const featured = sanitizeAppDoc('feat-app', {
    nameAr: 'مميز',
    isPublished: true,
    isFeatured: true,
    featuredOrder: 2,
  });
  assert.ok(featured);
  assert.equal(featured.isFeatured, true);
  assert.equal(featured.featuredOrder, 2);
});

test('getPublishedApps and routing separate landing (/) from catalog (/apps)', () => {
  assert.equal(
    getPublishedApps([appsSeed[0], { ...appsSeed[1], isPublished: false }]).length,
    1,
  );
  assert.deepEqual(parseHashRoute('#/'), { view: 'landing' });
  assert.deepEqual(parseHashRoute('#/apps'), { view: 'apps' });
  assert.deepEqual(parseHashRoute('#/contact'), { view: 'contact' });
  assert.deepEqual(parseHashRoute('#/add-app'), { view: 'add-app' });
  assert.deepEqual(parseHashRoute('#/account'), { view: 'account' });
  assert.deepEqual(parseHashRoute('#/unknown-path'), { view: 'landing' });
  assert.deepEqual(parseHashRoute('#/app/doctor-cashier'), {
    view: 'app',
    appId: 'doctor-cashier',
  });
  assert.equal(buildHashRoute({ view: 'landing' }), '#/');
  assert.equal(buildHashRoute({ view: 'apps' }), '#/apps');
  assert.equal(buildHashRoute({ view: 'contact' }), '#/contact');
  assert.equal(buildHashRoute({ view: 'account' }), '#/account');
  assert.equal(buildHashRoute({ view: 'add-app' }), '#/add-app');
  assert.equal(buildHashRoute({ view: 'about' }), '#/about');
});
