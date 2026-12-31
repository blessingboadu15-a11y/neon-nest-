import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#22D3EE]/15 text-[#22D3EE] border border-[#22D3EE]/30 hover:bg-[#22D3EE]/25 transition-colors font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
          compact ? 'px-3 py-1.5 text-xs min-h-[36px]' : 'px-4 py-2 text-xs min-h-[40px]'
        }`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>Install App</span>
      </button>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowGuide(true)}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#22D3EE]/12 text-[#22D3EE] border border-[#22D3EE]/25 hover:bg-[#22D3EE]/20 transition-colors font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
          compact ? 'px-3 py-1.5 text-xs min-h-[36px]' : 'px-4 py-2 text-xs min-h-[40px]'
        }`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{isIOS ? 'Add to Home' : 'Install App'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#151C35] border border-white/10 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#F8FAFC]">Install Neon Nest</h3>
                <p className="text-xs text-[#AAB4CC] mt-1">
                  Run it full-screen like a native app on your phone or computer.
                </p>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="p-2 rounded-xl text-[#AAB4CC] hover:text-white hover:bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-3 text-sm text-[#F8FAFC] leading-relaxed">
                <p className="flex items-center gap-2">
                  <Share className="w-4 h-4 text-[#22D3EE] shrink-0" />
                  <span>1. Tap the <strong>Share</strong> button in Safari.</span>
                </p>
                <p>2. Scroll down and select <strong>Add to Home Screen</strong>.</p>
                <p>3. Launch Neon Nest anytime straight from your home screen.</p>
              </div>
            ) : (
              <div className="space-y-2.5 text-sm text-[#AAB4CC] leading-relaxed">
                <p className="text-[#F8FAFC]">1. Open your browser menu (Chrome, Edge, or Brave).</p>
                <p className="text-[#F8FAFC]">2. Choose <strong>Install Neon Nest</strong> or <strong>Add to Home screen</strong>.</p>
                <p>Neon Nest opens in its own standalone window with offline caching for lessons.</p>
              </div>
            )}

            <button
              onClick={() => setShowGuide(false)}
              className="w-full h-11 rounded-xl bg-[#8B5CF6] text-white font-semibold text-sm hover:bg-[#A855F7] transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-500/95 text-[#080B1A] px-3.5 py-2 text-xs font-bold shadow-lg">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline mode — cached lessons available</span>
    </div>
  );
};
