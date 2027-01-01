import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveReviewAuthorName,
  REVIEW_AUTHOR_NAME_MAX,
  reviewAuthorLabel,
  validateReviewName,
} from './reviews';

test('validateReviewName always accepts the real name and never blocks it', () => {
  assert.deepEqual(validateReviewName('real', ''), { valid: true, error: null });
  assert.deepEqual(validateReviewName('real', 'أي حاجة'), { valid: true, error: null });
});

test('validateReviewName requires a non-empty alias and caps it at 60 characters', () => {
  assert.equal(validateReviewName('alias', '   ').valid, false);
  assert.equal(validateReviewName('alias', '').error?.length ? true : false, true);
  assert.equal(
    validateReviewName('alias', 'ا'.repeat(REVIEW_AUTHOR_NAME_MAX)).valid,
    true,
  );
  assert.equal(
    validateReviewName('alias', 'ا'.repeat(REVIEW_AUTHOR_NAME_MAX + 1)).valid,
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
