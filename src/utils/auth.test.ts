import test from 'node:test';
import assert from 'node:assert/strict';
import {
  deriveDisplayName,
  formatGoogleAuthError,
  isAuthCancelledError,
  isValidEmail,
  mapFirebaseAuthError,
  validateSignInForm,
  validateSignUpForm,
} from './auth';

test('isValidEmail accepts standard emails and rejects malformed input', () => {
  assert.equal(isValidEmail('user@example.com'), true);
  assert.equal(isValidEmail('  name.tag@nazzel.app  '), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail(''), false);
});

test('validateSignUpForm enforces valid email, min password length, and confirmation match', () => {
  assert.equal(validateSignUpForm('bad', '123456', '123456').valid, false);
  const shortPwd = validateSignUpForm('user@nazzel.app', '1234', '1234');
  assert.equal(shortPwd.valid, false);
  assert.match(shortPwd.error ?? '', /قصير/);

  const mismatch = validateSignUpForm('user@nazzel.app', '123456', '654321');
  assert.equal(mismatch.valid, false);
  assert.match(mismatch.error ?? '', /غير مطابق/);

  assert.equal(validateSignUpForm('user@nazzel.app', '123456', '123456').valid, true);
});

test('validateSignInForm requires valid email and non-empty password', () => {
  assert.equal(validateSignInForm('', '123456').valid, false);
  assert.equal(validateSignInForm('user@nazzel.app', '').valid, false);
  assert.equal(validateSignInForm('user@nazzel.app', '123456').valid, true);
});

test('deriveDisplayName creates a safe bounded display name from email', () => {
  assert.equal(deriveDisplayName('mohamed@nazzel.app'), 'mohamed');
  assert.equal(deriveDisplayName(''), 'مستخدم نزّل');
  assert.ok(deriveDisplayName(`${'a'.repeat(100)}@example.com`).length <= 60);
});

test('mapFirebaseAuthError maps required Firebase Auth codes and returns raw code otherwise', () => {
  assert.equal(mapFirebaseAuthError({ code: 'auth/email-already-in-use' }), 'الإيميل ده مسجل بالفعل');
  assert.equal(mapFirebaseAuthError({ code: 'auth/weak-password' }), 'كلمة المرور ضعيفة');
  assert.equal(mapFirebaseAuthError({ code: 'auth/invalid-email' }), 'الإيميل غير صحيح');
  assert.equal(
    mapFirebaseAuthError({ code: 'auth/operation-not-allowed' }),
    'إنشاء الحسابات مقفول في إعدادات المشروع',
  );
  assert.equal(
    mapFirebaseAuthError({ code: 'auth/api-key-not-valid' }),
    'مفتاح المشروع مرفوض من النطاق الحالي',
  );
  assert.equal(
    mapFirebaseAuthError({ code: 'auth/invalid-api-key' }),
    'مفتاح المشروع مرفوض من النطاق الحالي',
  );
  assert.equal(
    mapFirebaseAuthError({ code: 'auth/requests-from-referer-blocked' }),
    'مفتاح المشروع مرفوض من النطاق الحالي',
  );
  assert.equal(
    mapFirebaseAuthError({
      code: 'auth/internal-error',
      message: 'requests-from-referer-<empty>-are-blocked',
    }),
    'مفتاح المشروع مرفوض من النطاق الحالي',
  );
  assert.equal(
    mapFirebaseAuthError({ code: 'auth/configuration-not-found' }),
    'Firebase Auth مش متفعّل على المشروع',
  );
  assert.equal(mapFirebaseAuthError({ code: 'auth/network-request-failed' }), 'مشكلة في الاتصال');
  assert.equal(mapFirebaseAuthError({ code: 'auth/custom-unknown-code' }), 'auth/custom-unknown-code');
  assert.doesNotMatch(mapFirebaseAuthError({ code: 'auth/custom-unknown-code' }), /غير متوقع/);
});

test('isAuthCancelledError treats a closed Google popup as "no error"', () => {
  assert.equal(isAuthCancelledError({ code: 'auth/popup-closed-by-user' }), true);
  assert.equal(isAuthCancelledError({ code: 'auth/cancelled-popup-request' }), true);
  assert.equal(isAuthCancelledError({ code: 'auth/popup-blocked' }), false);
});

test('formatGoogleAuthError maps the Google popup and credential codes', () => {
  assert.match(
    formatGoogleAuthError({ code: 'auth/popup-blocked' }).label,
    /النوافذ المنبثقة/,
  );
  assert.match(
    formatGoogleAuthError({ code: 'auth/account-exists-with-different-credential' }).label,
    /بطريقة تانية/,
  );
  assert.match(
    formatGoogleAuthError({ code: 'auth/network-request-failed' }).label,
    /الاتصال/,
  );
  assert.equal(
    formatGoogleAuthError({ code: 'auth/email-already-in-use' }).label,
    'الإيميل ده مسجل بالفعل',
  );
});
