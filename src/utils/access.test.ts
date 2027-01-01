import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateDeveloperAccess,
  evaluateDownloadAccess,
  formatArabicConsoleError,
  parseFeaturesText,
  sanitizeSlugFromName,
  SUPPORT_MESSAGE_MAX_LENGTH,
  validateDeveloperAppForm,
  validateSupportMessage,
} from './access';

test('evaluateDownloadAccess blocks guests and unverified emails, allows verified users', () => {
  const guest = evaluateDownloadAccess(null);
  assert.equal(guest.status, 'require_auth');

  const unverified = evaluateDownloadAccess({ emailVerified: false });
  assert.equal(unverified.status, 'require_email_verification');

  const verified = evaluateDownloadAccess({ emailVerified: true });
  assert.equal(verified.status, 'allowed');
});

test('evaluateDeveloperAccess enforces sign-in and isDeveloper == true', () => {
  assert.equal(evaluateDeveloperAccess(null, true).status, 'require_auth');
  assert.equal(evaluateDeveloperAccess({ uid: 'u1' }, false).status, 'not_developer');
  assert.equal(evaluateDeveloperAccess({ uid: 'u1' }, true).status, 'allowed');
});

test('validateSupportMessage enforces non-empty text and max length', () => {
  assert.equal(validateSupportMessage('   ').valid, false);
  assert.equal(validateSupportMessage('أ'.repeat(SUPPORT_MESSAGE_MAX_LENGTH + 1)).valid, false);
  assert.equal(validateSupportMessage('مرحباً، أرغب في تفعيل حساب المطور.').valid, true);
});

test('validateDeveloperAppForm validates URLs, version, platforms, and required fields', () => {
  const validInput = {
    nameAr: 'تطبيق تجريبي',
    nameEn: 'Trial App',
    taglineAr: 'وصف مختصر واضح',
    descriptionAr: 'وصف كامل للتطبيق ومميزاته الأساسية.',
    category: 'أدوات' as const,
    version: '1.2.0',
    sizeMb: '32.5',
    developerName: 'مطوّر نزّل',
    platforms: ['windows' as const],
    iconUrl: '',
    downloadUrl: 'https://example.com/setup.exe',
    featuresText: 'سريع\n\nيعمل أوفلاين',
  };

  assert.equal(validateDeveloperAppForm(validInput).valid, true);
  assert.equal(validateDeveloperAppForm({ ...validInput, downloadUrl: 'javascript:alert(1)' }).valid, false);
  assert.equal(validateDeveloperAppForm({ ...validInput, iconUrl: 'ftp://example.com/icon.png' }).valid, false);
  assert.equal(validateDeveloperAppForm({ ...validInput, version: 'v1' }).valid, false);
  assert.equal(validateDeveloperAppForm({ ...validInput, platforms: [] }).valid, false);
  assert.deepEqual(parseFeaturesText(validInput.featuresText), ['سريع', 'يعمل أوفلاين']);
  assert.equal(sanitizeSlugFromName('Doctor Cashier!', 'fallback'), 'doctor-cashier');
});

test('formatArabicConsoleError preserves clear Arabic prefix and details', () => {
  const formatted = formatArabicConsoleError('تعذّر الحفظ', new Error('permission-denied'));
  assert.equal(formatted, 'تعذّر الحفظ: permission-denied');
});
