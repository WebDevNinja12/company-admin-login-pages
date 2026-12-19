'use client';

import { useEffect, useState } from 'react';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

export function PwaRegister() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [show, setShow] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [iosHint, setIosHint] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.warn('[pwa] SW register failed', err);
      });
    }

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      // @ts-expect-error iOS Safari
      window.navigator.standalone === true;
    if (standalone) {
      setInstalled(true);
      return;
    }

    const isIos =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isIos) {
      setIosHint(true);
      setShow(true);
    }

    const onBip = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setShow(true);
      setIosHint(false);
    };
    window.addEventListener('beforeinstallprompt', onBip);

    const onInstalled = () => {
      setShow(false);
      setInstalled(true);
      setDeferred(null);
    };
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBip);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === 'accepted') setShow(false);
    setDeferred(null);
  }

  if (installed || !show) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md sm:left-auto sm:right-6">
      <div className="rounded-2xl border border-slate-700 bg-slate-900/95 p-4 shadow-2xl backdrop-blur">
        <p className="text-sm font-semibold text-white">Install Hama Admin</p>
        {iosHint ? (
          <p className="mt-1 text-xs text-slate-400">
            On iPhone: open in <strong className="text-slate-200">Safari</strong> → Share →{" "}
            <strong className="text-slate-200">Add to Home Screen</strong>.
          </p>
        ) : (
          <p className="mt-1 text-xs text-slate-400">
            Add to your home screen for a full-screen app. The site still works in the browser.
          </p>
        )}
        <div className="mt-3 flex gap-2">
          {deferred && (
            <button
              type="button"
              onClick={install}
              className="flex-1 rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-500"
            >
              Install app
            </button>
          )}
          <button
            type="button"
            onClick={() => setShow(false)}
            className="rounded-xl border border-slate-600 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}
