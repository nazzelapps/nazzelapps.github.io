import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidRealName,
  resolveReviewAuthorName,
  REVIEW_AUTHOR_NAME_MAX,
  reviewAuthorLabel,
  sanitizeReviewName,
  validateReviewName,
} from './reviews';

test('validateReviewName requires a real Arabic name for the real mode', () => {
  assert.equal(validateReviewName('real', '', '').valid, false);
  assert.equal(validateReviewName('real', '   ', '').valid, false);
  assert.equal(validateReviewName('real', 'qa.nazzel', '').valid, false);
  assert.equal(validateReviewName('real', 'مستخدم نزّل', '').valid, true);
  assert.deepEqual(validateReviewName('real', 'أحمد محمود', 'أبو حمزة'), {
    valid: true,
    error: null,
  });
  assert.equal(
    validateReviewName('real', 'ا'.repeat(REVIEW_AUTHOR_NAME_MAX), '').valid,
    true,
  );
  assert.equal(
    validateReviewName('real', 'ا'.repeat(REVIEW_AUTHOR_NAME_MAX + 1), '').valid,
    false,
  );
});

test('validateReviewName requires a non-empty alias and caps it at 60 characters', () => {
  assert.equal(validateReviewName('alias', 'أحمد محمود', '   ').valid, false);
  assert.equal(
    validateReviewName('alias', 'أحمد محمود', '').error?.length ? true : false,
    true,
  );
  assert.equal(
    validateReviewName('alias', '', 'ا'.repeat(REVIEW_AUTHOR_NAME_MAX)).valid,
    true,
  );
  assert.equal(
    validateReviewName('alias', '', 'ا'.repeat(REVIEW_AUTHOR_NAME_MAX + 1)).valid,
    false,
  );
});

test('resolveReviewAuthorName stores the chosen alias, and falls back to the real name when the alias is blank', () => {
  assert.equal(resolveReviewAuthorName('alias', 'أحمد ماهر', '  أبو حمزة  '), 'أبو حمزة');
  assert.equal(resolveReviewAuthorName('real', 'أحمد ماهر', 'أبو حمزة'), 'أحمد ماهر');
  assert.equal(resolveReviewAuthorName('alias', 'أحمد ماهر', '   '), 'أحمد ماهر');
  assert.equal(resolveReviewAuthorName('real', '   ', ''), 'مستخدم نزّل');
  assert.equal(
    resolveReviewAuthorName('alias', 'أحمد ماهر', 'ا'.repeat(90)).length,
    REVIEW_AUTHOR_NAME_MAX,
  );
});

test('reviewAuthorLabel shows the alias exactly as written, and keeps the Arabic-only formatting for real names', () => {
  assert.equal(
    reviewAuthorLabel({ userName: 'Ahmed M.', isAlias: true }),
    'Ahmed M.',
  );
  assert.equal(
    reviewAuthorLabel({ userName: 'أبو حمزة', isAlias: true }),
    'أبو حمزة',
  );
  assert.equal(
    reviewAuthorLabel({ userName: 'mahamedalshhat', isAlias: false }),
    'مستخدم نزّل',
  );
  assert.equal(
    reviewAuthorLabel({ userName: 'أحمد ماهر', isAlias: false }),
    'أحمد ماهر',
  );
  assert.equal(reviewAuthorLabel({ userName: '   ', isAlias: true }), 'مستخدم نزّل');
});

test('isValidRealName accepts Arabic names only and sanitizeReviewName trims to the limit', () => {
  assert.equal(isValidRealName('أحمد محمود'), true);
  assert.equal(isValidRealName('  أحمد  '), true);
  assert.equal(isValidRealName(''), false);
  assert.equal(isValidRealName('   '), false);
  assert.equal(isValidRealName('Ahmed Maher'), false);
  assert.equal(isValidRealName('qa.nazzel.2027'), false);
  assert.equal(isValidRealName('ا'.repeat(REVIEW_AUTHOR_NAME_MAX + 1)), false);
  assert.equal(sanitizeReviewName('  أحمد محمود  '), 'أحمد محمود');
  assert.equal(sanitizeReviewName('ا'.repeat(90)).length, REVIEW_AUTHOR_NAME_MAX);
});
