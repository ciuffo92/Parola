import React, { useState } from 'react';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
      >
        <Download className="h-4 w-4" />
        <span>{compact ? 'App laden' : 'Als App installieren'}</span>
      </button>
    );
  }

  // Always offer the iPhone guide on iOS or when desktop browser doesn't fire beforeinstallprompt
  return (
    <>
      <button
        type="button"
        onClick={() => setShowIOSGuide(true)}
        className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 ${
          compact ? 'text-xs' : 'text-sm'
        }`}
      >
        <Smartphone className="h-4 w-4 text-blue-700" />
        <span>{isIOS ? 'Auf iPhone sichern' : 'iPhone-App-Guide'}</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-sm sm:items-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
        >
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white p-6 pb-safe shadow-xl border border-slate-200">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="ios-install-title" className="font-display text-xl font-semibold text-slate-900">
                  Parola auf dem iPhone installieren
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Funktioniert wie eine echte App – optimiert für iPhone 13 mini, iPhone 15 und iOS Safari.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Schließen"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <ol className="mt-5 space-y-4 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 font-mono-tabular text-xs font-semibold text-blue-700">
                  1
                </span>
                <div className="pt-0.5">
                  Öffne diese Seite in <strong>Safari</strong> auf deinem iPhone und tippe unten auf das{' '}
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                    <Share className="h-4 w-4 text-blue-700" /> Teilen-Symbol
                  </span>
                  .
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 font-mono-tabular text-xs font-semibold text-blue-700">
                  2
                </span>
                <div className="pt-0.5">
                  Scrolle etwas nach unten und wähle{' '}
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                    <PlusSquare className="h-4 w-4 text-blue-700" /> Zum Home-Bildschirm
                  </span>
                  .
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 font-mono-tabular text-xs font-semibold text-blue-700">
                  3
                </span>
                <div className="pt-0.5">
                  Tippe oben rechts auf <strong>Hinzufügen</strong>. Danach startet Parola im Vollbild und speichert deinen Lernfortschritt offline.
                </div>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-6 w-full min-h-[48px] rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Verstanden
            </button>
          </div>
        </div>
      )}
    </>
  );
};
