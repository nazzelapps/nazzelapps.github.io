import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAppShareUrl,
  copyShareUrl,
  isShareCancellation,
  shareApp,
  SHARE_COPY_SUCCESS_MESSAGE,
  SHARE_FAILED_MESSAGE,
} from './share';

interface BrowserStub {
  navigator?: { share?: (data: { title?: string; text?: string; url?: string }) => Promise<void>; clipboard?: unknown };
  document?: unknown;
}

function makeFakeDocument(execCommandResult: boolean, onCommand: (cmd: string) => void) {
  return {
    createElement: () => ({
      value: '',
      style: {},
      setAttribute() {},
      select() {},
      setSelectionRange() {},
    }),
    body: { appendChild() {}, removeChild() {} },
    execCommand: (cmd: string) => {
      onCommand(cmd);
      return execCommandResult;
    },
  };
}

async function withBrowserGlobals<T>(stub: BrowserStub, run: () => Promise<T>): Promise<T> {
  const originalNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'navigator', { value: stub.navigator, configurable: true });
  Object.defineProperty(globalThis, 'document', { value: stub.document, configurable: true });
  try {
    return await run();
  } finally {
    if (originalNavigator) {
      Object.defineProperty(globalThis, 'navigator', originalNavigator);
    }
    if (originalDocument) {
      Object.defineProperty(globalThis, 'document', originalDocument);
    } else {
      delete (globalThis as { document?: unknown }).document;
    }
  }
}

test('رابط المشاركة بيتبني على دومين الموقع مع مسار صفحة التطبيق', () => {
  assert.equal(buildAppShareUrl('nabta'), 'https://nazzelapps.github.io/#/app/nabta');
  assert.equal(
    buildAppShareUrl('doctor-cashier-nazzel'),
    'https://nazzelapps.github.io/#/app/doctor-cashier-nazzel',
  );
});

test('معرّف التطبيق بيتشفّر عشان الرابط يفضل صالح', () => {
  assert.equal(buildAppShareUrl('a b'), 'https://nazzelapps.github.io/#/app/a%20b');
  assert.equal(buildAppShareUrl('a/b'), 'https://nazzelapps.github.io/#/app/a%2Fb');
});

test('قفل شيت المشاركة (AbortError) مش بيتعامل كخطأ', () => {
  assert.equal(isShareCancellation({ name: 'AbortError' }), true);
  assert.equal(isShareCancellation(new Error('boom')), false);
  assert.equal(isShareCancellation(null), false);
  assert.equal(isShareCancellation('AbortError'), false);
});

test('لو المتصفح بيدعم navigator.share بيتنادى بالاسم والوصف والرابط', async () => {
  const calls: { title?: string; text?: string; url?: string }[] = [];
  const navigatorStub = {
    share: async (data: { title?: string; text?: string; url?: string }) => {
      calls.push(data);
    },
  };

  const result = await withBrowserGlobals({ navigator: navigatorStub }, () =>
    shareApp({ title: 'نبتة', text: 'وصف', url: 'https://nazzelapps.github.io/#/app/nabta' }),
  );

  assert.equal(result.status, 'shared');
  assert.deepEqual(calls, [
    { title: 'نبتة', text: 'وصف', url: 'https://nazzelapps.github.io/#/app/nabta' },
  ]);
});

test('قفل الشيت بيرجّع cancelled من غير رسالة خطأ', async () => {
  const navigatorStub = {
    share: async () => {
      const error = new Error('cancelled');
      error.name = 'AbortError';
      throw error;
    },
  };

  const result = await withBrowserGlobals({ navigator: navigatorStub }, () =>
    shareApp({ title: 'نبتة', text: 'وصف', url: 'https://example.com/#/app/nabta' }),
  );

  assert.equal(result.status, 'cancelled');
});

test('لو الشيت الأصلية رفضت بيتحوّل للنسخ', async () => {
  const written: string[] = [];
  const navigatorStub = {
    share: async () => {
      throw new Error('NotAllowedError');
    },
    clipboard: {
      writeText: async (value: string) => {
        written.push(value);
      },
    },
  };

  const result = await withBrowserGlobals({ navigator: navigatorStub }, () =>
    shareApp({ title: 'نبتة', text: 'وصف', url: 'https://example.com/#/app/nabta' }),
  );

  assert.equal(result.status, 'copied');
  assert.deepEqual(written, ['https://example.com/#/app/nabta']);
});

test('من غير clipboard API بينسخ بالطريقة القديمة', async () => {
  const commands: string[] = [];
  const navigatorStub = {};

  const copied = await withBrowserGlobals(
    { navigator: navigatorStub, document: makeFakeDocument(true, (cmd) => commands.push(cmd)) },
    () => copyShareUrl('https://example.com/#/app/nabta'),
  );

  assert.equal(copied, true);
  assert.deepEqual(commands, ['copy']);
});

test('لو النسخ فشل بكل الطرق بيرجّع رسالة واضحة', async () => {
  const navigatorStub = {
    share: async () => {
      throw new Error('not supported');
    },
    clipboard: {
      writeText: async () => {
        throw new Error('blocked');
      },
    },
  };

  const result = await withBrowserGlobals(
    { navigator: navigatorStub, document: makeFakeDocument(false, () => {}) },
    () => shareApp({ title: 'نبتة', text: 'وصف', url: 'https://example.com/#/app/nabta' }),
  );

  assert.equal(result.status, 'failed');
  assert.equal(result.status === 'failed' ? result.message : '', SHARE_FAILED_MESSAGE);
  assert.ok(SHARE_FAILED_MESSAGE.length > 0);
  assert.ok(SHARE_COPY_SUCCESS_MESSAGE.includes('نسخ'));
});
