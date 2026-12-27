import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return (
      <p className="text-sm text-ink-muted">
        Installed as an offline desktop or mobile application.
      </p>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 rounded-sm border border-gold-deep bg-paper px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-paper cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        Install Offline App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 rounded-sm border border-rule bg-paper px-4 py-2 text-sm font-medium text-ink hover:border-gold-deep cursor-pointer"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Install on iPhone / iPad
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="paper-sheet w-full max-w-sm rounded-sm p-6">
              <div className="flex items-start justify-between gap-4">
                <h3 id="ios-install-title" className="font-display text-lg font-semibold text-ink">
                  Install on Safari
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close installation guide"
                  className="text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-2 text-sm leading-relaxed text-ink-muted">
                <li>1. Tap the Share button in Safari&apos;s toolbar.</li>
                <li>2. Scroll down and select Add to Home Screen.</li>
                <li>3. Open CODETYPE anytime without an internet connection.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full rounded-sm bg-ink py-2.5 text-sm font-medium text-paper hover:bg-gold-deep cursor-pointer"
              >
                Close Guide
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <p className="text-sm text-ink-muted">
      Offline caching is active via your browser&apos;s service worker. Use your browser menu (&ldquo;Install app&rdquo; or &ldquo;Add to Dock&rdquo;) to pin CODETYPE locally.
    </p>
  );
};
