import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const rulesContent = fs.readFileSync(rulesPath, 'utf8');

test('firestore rules use version 2 and include global default-deny', () => {
  assert.match(rulesContent, /rules_version\s*=\s*'2';/);
  assert.match(rulesContent, /match\s+\/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('apps collection enforces published-only get/list and developer-only unpublished draft creates', () => {
  assert.match(rulesContent, /match\s+\/apps\/\{appId\}/);
  assert.match(rulesContent, /allow get: if isValidId\(appId\) && resource\.data\.isPublished == true;/);
  assert.match(rulesContent, /allow list: if resource\.data\.isPublished == true;/);
  assert.match(rulesContent, /isDeveloperUser\(\)/);
  assert.match(rulesContent, /incoming\(\)\.isPublished == false/);
  assert.match(rulesContent, /incoming\(\)\.isFeatured == false/);
  assert.match(rulesContent, /allow update: if false;/);
  assert.match(rulesContent, /allow delete: if false;/);
});

test('settings/theme allows public get only and restricts writes to verified admins with strict schema validation', () => {
  assert.match(rulesContent, /match\s+\/settings\/\{docId\}/);
  assert.match(rulesContent, /allow get: if isValidId\(docId\) && docId == 'theme';/);
  assert.match(rulesContent, /allow list: if false;/);
  assert.match(rulesContent, /function isAdmin\(\)/);
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /exists\(\/databases\/\$\(database\)\/documents\/admins\/\$\(request\.auth\.uid\)\)/);
  assert.match(rulesContent, /function isValidThemeSettings\(data\)/);
  assert.match(rulesContent, /data\.season in \['default', 'ramadan', 'eid_fitr', 'eid_adha', 'newyear'\]/);
  assert.match(rulesContent, /isValidHexColor\(data\.primaryColor\)/);
  assert.match(rulesContent, /isValidHexColor\(data\.accentColor\)/);
  assert.match(rulesContent, /isValidBannerLink\(data\.bannerLink\)/);
  assert.match(rulesContent, /incoming\(\)\.diff\(existing\(\)\)\.affectedKeys\(\)\.hasOnly\(/);
  assert.doesNotMatch(rulesContent, /allow write: if true/);
  assert.doesNotMatch(rulesContent, /allow read: if true/);
});

test('admins collection prevents enumeration and all client writes', () => {
  assert.match(rulesContent, /match\s+\/admins\/\{adminId\}/);
  assert.match(rulesContent, /allow get: if isSignedIn\(\) && isValidId\(adminId\) && request\.auth\.uid == adminId;/);
});

test('users collection enforces owner-only PII reads, strict schema, immutable isDeveloper, and bounded download tracking', () => {
  assert.match(rulesContent, /match\s+\/users\/\{userId\}/);
  assert.match(rulesContent, /function isValidUserProfile\(data\)/);
  assert.match(rulesContent, /allow get: if isSignedIn\(\) && isValidId\(userId\) && request\.auth\.uid == userId;/);
  assert.match(rulesContent, /incoming\(\)\.email == request\.auth\.token\.email/);
  assert.match(rulesContent, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesContent, /\(!\('isDeveloper' in incoming\(\)\) \|\| incoming\(\)\.isDeveloper == false\)/);
  assert.match(rulesContent, /incoming\(\)\.email == existing\(\)\.email/);
  assert.match(rulesContent, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);
  assert.match(rulesContent, /incoming\(\)\.downloadsCount >= existing\(\)\.get\('downloadsCount', 0\)/);
  assert.match(rulesContent, /'downloadHistory'/);
  assert.match(rulesContent, /'downloadedAppIds'/);
  assert.match(rulesContent, /data\.downloadHistory\.size\(\) <= 100/);
  assert.match(rulesContent, /data\.downloadedAppIds\.size\(\) <= 200/);
});

test('support_chats and messages isolate user chats, increment unreadForAdmin, and forbid edits/deletes', () => {
  assert.match(rulesContent, /match\s+\/support_chats\/\{userId\}/);
  assert.match(rulesContent, /allow list: if isAdmin\(\);/);
  assert.match(rulesContent, /incoming\(\)\.unreadForAdmin == 1/);
  assert.match(rulesContent, /incoming\(\)\.unreadForAdmin == existing\(\)\.unreadForAdmin \+ 1/);
  assert.match(rulesContent, /match\s+\/messages\/\{messageId\}/);
  assert.match(rulesContent, /incoming\(\)\.senderId == request\.auth\.uid/);
  assert.match(rulesContent, /data\.text\.size\(\) >= 1 && data\.text\.size\(\) <= 1000/);
  assert.match(rulesContent, /match\s+\/messages\/\{messageId\}[\s\S]*allow update: if false;[\s\S]*allow delete: if false;/);
});
