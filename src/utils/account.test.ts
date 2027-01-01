import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildNextUserDownloadState,
  formatArabicDate,
  formatArabicDateTime,
  MAX_DOWNLOAD_HISTORY,
  sanitizeDownloadedAppIds,
  sanitizeDownloadHistory,
} from './account';
import { getSupportMessageSenderLabel, resolveSupportMessageRole } from './access';
import { mapFirebaseAuthError, validateChangePasswordForm } from './auth';

test('buildNextUserDownloadState increments total downloads, deduplicates unique apps, and prepends newest entry', () => {
  const first = buildNextUserDownloadState(
    { downloadsCount: 0, downloadedAppIds: [], downloadHistory: [] },
    { id: 'app-1', nameAr: 'المصحف المرتل' },
    '2026-12-31T10:00:00.000Z',
  );
  assert.equal(first.downloadsCount, 1);
  assert.equal(first.uniqueAppsCount, 1);
  assert.deepEqual(first.downloadedAppIds, ['app-1']);
  assert.equal(first.downloadHistory[0].appName, 'المصحف المرتل');

  const secondSame = buildNextUserDownloadState(
    first,
    { id: 'app-1', nameAr: 'المصحف المرتل' },
    '2026-12-31T11:00:00.000Z',
  );
  assert.equal(secondSame.downloadsCount, 2);
  assert.equal(secondSame.uniqueAppsCount, 1);
  assert.equal(secondSame.downloadHistory.length, 2);
  assert.equal(secondSame.downloadHistory[0].downloadedAt, '2026-12-31T11:00:00.000Z');

  const thirdNew = buildNextUserDownloadState(
    secondSame,
    { id: 'app-2', nameAr: 'دكتور كاشير' },
    '2026-12-31T12:00:00.000Z',
  );
  assert.equal(thirdNew.downloadsCount, 3);
  assert.equal(thirdNew.uniqueAppsCount, 2);
  assert.deepEqual(thirdNew.downloadedAppIds, ['app-1', 'app-2']);
  assert.equal(thirdNew.downloadHistory[0].appId, 'app-2');
});

test('sanitizeDownloadHistory and sanitizeDownloadedAppIds strip invalid items and enforce bounds', () => {
  const ids = sanitizeDownloadedAppIds(['a', 'a', '', 123, 'b']);
  assert.deepEqual(ids, ['a', 'b']);

  const oversized = Array.from({ length: MAX_DOWNLOAD_HISTORY + 15 }, (_, idx) => ({
    appId: `app-${idx}`,
    appName: `تطبيق ${idx}`,
    downloadedAt: '2026-12-31T10:00:00.000Z',
  }));
  const cleaned = sanitizeDownloadHistory([null, { appId: '' }, ...oversized]);
  assert.equal(cleaned.length, MAX_DOWNLOAD_HISTORY);
  assert.equal(cleaned[0].appId, 'app-0');
});

test('formatArabicDate and formatArabicDateTime handle valid dates and nulls safely', () => {
  assert.equal(formatArabicDate(null), 'غير متاح');
  assert.equal(formatArabicDateTime(null), 'غير متاح');
  assert.ok(formatArabicDate('2026-12-31T10:00:00.000Z').includes('2026'));
  assert.ok(formatArabicDateTime('2026-12-31T10:00:00.000Z').includes('2026'));
});

test('resolveSupportMessageRole cleanly separates user and admin messages including shared-UID admin names', () => {
  assert.equal(resolveSupportMessageRole({ senderId: 'user-1', senderName: 'أحمد' }, 'user-1'), 'user');
  assert.equal(resolveSupportMessageRole({ senderId: 'admin-9', senderName: 'محمد' }, 'user-1'), 'admin');
  assert.equal(resolveSupportMessageRole({ senderId: 'user-1', senderName: 'إدارة نزّل' }, 'user-1'), 'admin');
  assert.equal(resolveSupportMessageRole({ senderId: 'user-1', senderName: 'الإدارة' }, 'user-1'), 'admin');
  assert.equal(resolveSupportMessageRole({ senderId: 'user-1', senderRole: 'admin' }, 'user-1'), 'admin');
  assert.equal(getSupportMessageSenderLabel('user'), 'أنا');
  assert.equal(getSupportMessageSenderLabel('admin'), 'إدارة نزّل');
});

test('validateChangePasswordForm and requires-recent-login mapping work as expected', () => {
  assert.equal(validateChangePasswordForm('', '123456', '123456').valid, false);
  assert.equal(validateChangePasswordForm('old123', '123', '123').valid, false);
  assert.equal(validateChangePasswordForm('old123', 'old123', 'old123').valid, false);
  assert.equal(validateChangePasswordForm('old123', 'new1234', 'mismatch').valid, false);
  assert.equal(validateChangePasswordForm('old123', 'new1234', 'new1234').valid, true);
  assert.match(mapFirebaseAuthError({ code: 'auth/requires-recent-login' }), /سجّل الخروج/);
});
