import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_THEME,
  SEASON_PALETTES,
  computeThemeCssVars,
  isInternalBannerLink,
  sanitizeBannerLink,
  sanitizeThemeDoc,
} from './theme';

test('sanitizeThemeDoc returns exact DEFAULT_THEME for missing or invalid payloads', () => {
  assert.deepEqual(sanitizeThemeDoc(null), DEFAULT_THEME);
  assert.deepEqual(sanitizeThemeDoc(undefined), DEFAULT_THEME);
  assert.deepEqual(sanitizeThemeDoc('bad'), DEFAULT_THEME);
});

test('sanitizeThemeDoc validates seasons, hex colors, banner fields, and logoText safely', () => {
  const ramadan = sanitizeThemeDoc({
    season: 'ramadan',
    primaryColor: '#d4af37',
    accentColor: '#f0c95a',
    bannerText: '  رمضان كريم — اكتشف تطبيقاتك الإسلامية  ',
    bannerLink: '/apps',
    bannerActive: true,
    logoText: 'نزّل رمضان',
  });

  assert.equal(ramadan.season, 'ramadan');
  assert.equal(ramadan.primaryColor, '#D4AF37');
  assert.equal(ramadan.accentColor, '#F0C95A');
  assert.equal(ramadan.bannerText, 'رمضان كريم — اكتشف تطبيقاتك الإسلامية');
  assert.equal(ramadan.bannerLink, '/apps');
  assert.equal(ramadan.bannerActive, true);
  assert.equal(ramadan.logoText, 'نزّل رمضان');

  // Invalid season, CSS injection color, javascript: link, empty logoText fall back to default
  const poisoned = sanitizeThemeDoc({
    season: 'unknown_season',
    primaryColor: 'red; url(evil)',
    accentColor: '#1234567',
    bannerText: 'رسالة',
    bannerLink: 'javascript:alert(1)',
    bannerActive: true,
    logoText: '   ',
  });

  assert.equal(poisoned.season, 'default');
  assert.equal(poisoned.primaryColor, SEASON_PALETTES.default.primary);
  assert.equal(poisoned.accentColor, SEASON_PALETTES.default.accent);
  assert.equal(poisoned.bannerLink, '');
  assert.equal(poisoned.logoText, 'نزّل');
});

test('bannerActive disables when bannerText is empty', () => {
  const result = sanitizeThemeDoc({
    season: 'eid_fitr',
    bannerText: '   ',
    bannerActive: true,
  });
  assert.equal(result.bannerActive, false);
  assert.equal(result.primaryColor, SEASON_PALETTES.eid_fitr.primary);
  assert.equal(result.accentColor, SEASON_PALETTES.eid_fitr.accent);
});

test('computeThemeCssVars maps every season to its full centralized palette and falls back to default', () => {
  const defaultVars = computeThemeCssVars(DEFAULT_THEME);
  assert.equal(defaultVars['--nazzel-header'], '#0B3B32');
  assert.equal(defaultVars['--nazzel-bg'], '#F4F6F5');
  assert.equal(defaultVars['--nazzel-card'], '#FFFFFF');
  assert.equal(defaultVars['--nazzel-primary'], '#0E7C66');
  assert.equal(defaultVars['--nazzel-text'], '#13221E');
  assert.equal(defaultVars['--nazzel-accent'], '#E6B85C');

  const ramadanVars = computeThemeCssVars({ ...DEFAULT_THEME, season: 'ramadan' });
  assert.equal(ramadanVars['--nazzel-header'], SEASON_PALETTES.ramadan.header);
  assert.equal(ramadanVars['--nazzel-bg'], SEASON_PALETTES.ramadan.bg);
  assert.equal(ramadanVars['--nazzel-card'], SEASON_PALETTES.ramadan.card);
  assert.equal(ramadanVars['--nazzel-primary'], SEASON_PALETTES.ramadan.primary);
  assert.equal(ramadanVars['--nazzel-on-primary'], '#0B1528');

  const eidFitrVars = computeThemeCssVars({ ...DEFAULT_THEME, season: 'eid_fitr' });
  assert.equal(eidFitrVars['--nazzel-bg'], SEASON_PALETTES.eid_fitr.bg);
  assert.equal(eidFitrVars['--nazzel-primary'], SEASON_PALETTES.eid_fitr.primary);

  const eidAdhaVars = computeThemeCssVars({ ...DEFAULT_THEME, season: 'eid_adha' });
  assert.equal(eidAdhaVars['--nazzel-header'], SEASON_PALETTES.eid_adha.header);
  assert.equal(eidAdhaVars['--nazzel-primary'], SEASON_PALETTES.eid_adha.primary);

  const newYearVars = computeThemeCssVars({ ...DEFAULT_THEME, season: 'newyear' });
  assert.equal(newYearVars['--nazzel-header'], SEASON_PALETTES.newyear.header);
  assert.equal(newYearVars['--nazzel-bg'], SEASON_PALETTES.newyear.bg);
  assert.equal(newYearVars['--nazzel-accent'], SEASON_PALETTES.newyear.accent);
  assert.equal(newYearVars['--nazzel-on-primary'], '#0B1120');

  const unknownVars = computeThemeCssVars({
    ...DEFAULT_THEME,
    season: 'invalid' as never,
  });
  assert.deepEqual(unknownVars, defaultVars);
});

test('sanitizeBannerLink and isInternalBannerLink allow only safe links', () => {
  assert.equal(sanitizeBannerLink('/apps'), '/apps');
  assert.equal(sanitizeBannerLink('https://nazzel.app/promo'), 'https://nazzel.app/promo');
  assert.equal(sanitizeBannerLink('//evil.com'), '');
  assert.equal(sanitizeBannerLink('javascript:void(0)'), '');
  assert.equal(isInternalBannerLink('/apps'), true);
  assert.equal(isInternalBannerLink('https://nazzel.app/'), false);
});
