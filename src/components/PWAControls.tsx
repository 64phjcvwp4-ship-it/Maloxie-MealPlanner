import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  Download,
  Monitor,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { usePWAInstall, type InstallPlatform } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { BubbleButton } from './BubbleControls';

interface PWAInstallButtonProps {
  compactOnMobile?: boolean;
  label?: string;
  variant?: 'default' | 'dark' | 'sage' | 'terracotta' | 'primary';
  size?: 'xs' | 'sm' | 'md';
  showWhenInstalled?: boolean;
}

const PLATFORM_TABS: Array<{
  id: InstallPlatform;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'ios', label: 'iPhone / iPad', icon: Smartphone },
  { id: 'android', label: 'Android', icon: Smartphone },
  { id: 'desktop', label: 'Desktop', icon: Monitor },
];

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compactOnMobile = true,
  label = 'Add to Home',
  variant = 'default',
  size = 'sm',
  showWhenInstalled = false,
}) => {
  const { isInstallable, isInstalled, platform, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState<InstallPlatform>(platform);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    setSelectedTab(platform);
  }, [platform]);

  useEffect(() => {
    if (!guideOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGuideOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [guideOpen]);

  if (isInstalled && !showWhenInstalled) {
    return null;
  }

  const handleOneTapInstall = async () => {
    if (!isInstallable) return;
    setInstalling(true);
    try {
      const accepted = await install();
      if (accepted) {
        setGuideOpen(false);
      }
    } finally {
      setInstalling(false);
    }
  };

  return (
    <>
      <BubbleButton
        variant={variant}
        size={size}
        onClick={() => setGuideOpen(true)}
        aria-label="How to add Maloxie to your home screen"
        title="How to add Maloxie to your home screen"
        style={compactOnMobile ? { padding: '0 10px' } : undefined}
        className={compactOnMobile ? 'sm:!px-3.5' : undefined}
      >
        <Smartphone className="w-3.5 h-3.5 shrink-0" />
        <span className={compactOnMobile ? 'hidden sm:inline' : 'inline'}>
          {label}
        </span>
      </BubbleButton>

      {guideOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-to-home-title"
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/65 p-4 backdrop-blur-[2px]"
            onClick={(e) => {
              if (e.target === e.currentTarget) setGuideOpen(false);
            }}
          >
            <div className="w-full max-w-md rounded-2xl bg-[#FAF8F6] border border-[#D9D0CB] p-5 sm:p-6 shadow-2xl text-[#2E2D24] max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h3
                    id="add-to-home-title"
                    className="font-display text-lg sm:text-xl font-bold text-[#2E2D24]"
                  >
                    Add Maloxie to Home Screen
                  </h3>
                  <p className="text-xs text-[#6A6754]">
                    Open Maloxie like a native app with offline recipes and timers.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close home screen guide"
                  onClick={() => setGuideOpen(false)}
                  className="p-1.5 rounded-full text-[#6A6754] hover:text-[#2E2D24] hover:bg-[#EAE4E0] transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isInstalled && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#6A6754]/12 border border-[#6A6754]/30 px-3.5 py-2.5 text-xs text-[#2E2D24]">
                  <CheckCircle2 className="w-4 h-4 text-[#6A6754] shrink-0" />
                  <span>Maloxie is already running as an installed app on this device.</span>
                </div>
              )}

              {isInstallable && !isInstalled && (
                <div className="mt-4 rounded-xl bg-[#F7ECE6] border border-[#B86B4B]/40 p-3.5 flex items-center justify-between gap-3">
                  <div className="text-xs text-[#2E2D24] leading-snug">
                    <div className="font-semibold">Quick install ready</div>
                    <div className="text-[#6A6754]">
                      Your browser supports direct one-tap installation.
                    </div>
                  </div>
                  <BubbleButton
                    variant="terracotta"
                    size="sm"
                    onClick={() => void handleOneTapInstall()}
                    disabled={installing}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{installing ? 'Installing...' : 'Install Now'}</span>
                  </BubbleButton>
                </div>
              )}

              {/* Device Selector Tabs */}
              <div
                role="tablist"
                aria-label="Choose your device for instructions"
                className="mt-4 grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#EAE4E0]/85"
              >
                {PLATFORM_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = selectedTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedTab(tab.id)}
                      className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#FAF8F6] text-[#2E2D24] shadow-sm'
                          : 'text-[#6A6754] hover:text-[#2E2D24]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Step-by-Step Instructions */}
              <div className="mt-4 space-y-3">
                {selectedTab === 'ios' && (
                  <ol className="space-y-3 text-sm text-[#4A483A]">
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#3B392D] text-[#FAF8F6] text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        1
                      </span>
                      <div className="leading-relaxed">
                        Open Maloxie in <strong className="text-[#2E2D24]">Safari</strong> on your iPhone or iPad (in-app browsers like WhatsApp or Instagram do not show the option).
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#3B392D] text-[#FAF8F6] text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        2
                      </span>
                      <div className="leading-relaxed">
                        Tap the{' '}
                        <span className="inline-flex items-center gap-1 font-semibold text-[#2E2D24]">
                          <Share className="w-3.5 h-3.5 text-[#9E5236]" />
                          Share
                        </span>{' '}
                        button in Safari&apos;s bottom or top toolbar.
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#3B392D] text-[#FAF8F6] text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        3
                      </span>
                      <div className="leading-relaxed">
                        Scroll down and tap{' '}
                        <span className="inline-flex items-center gap-1 font-semibold text-[#2E2D24]">
                          <PlusSquare className="w-3.5 h-3.5 text-[#9E5236]" />
                          Add to Home Screen
                        </span>
                        , then tap <strong className="text-[#2E2D24]">Add</strong>.
                      </div>
                    </li>
                  </ol>
                )}

                {selectedTab === 'android' && (
                  <ol className="space-y-3 text-sm text-[#4A483A]">
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#3B392D] text-[#FAF8F6] text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        1
                      </span>
                      <div className="leading-relaxed">
                        Open Maloxie in <strong className="text-[#2E2D24]">Chrome</strong> and tap the{' '}
                        <span className="inline-flex items-center gap-0.5 font-semibold text-[#2E2D24]">
                          <MoreVertical className="w-3.5 h-3.5 text-[#9E5236]" />
                          menu
                        </span>{' '}
                        button in the top-right corner.
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#3B392D] text-[#FAF8F6] text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        2
                      </span>
                      <div className="leading-relaxed">
                        Tap <strong className="text-[#2E2D24]">Add to home screen</strong> or{' '}
                        <strong className="text-[#2E2D24]">Install app</strong>.
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#3B392D] text-[#FAF8F6] text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        3
                      </span>
                      <div className="leading-relaxed">
                        Confirm <strong className="text-[#2E2D24]">Install / Add</strong> to place Maloxie on your home screen.
                      </div>
                    </li>
                  </ol>
                )}

                {selectedTab === 'desktop' && (
                  <ol className="space-y-3 text-sm text-[#4A483A]">
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#3B392D] text-[#FAF8F6] text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        1
                      </span>
                      <div className="leading-relaxed">
                        In <strong className="text-[#2E2D24]">Chrome or Edge</strong>, click the{' '}
                        <span className="inline-flex items-center gap-1 font-semibold text-[#2E2D24]">
                          <Download className="w-3.5 h-3.5 text-[#9E5236]" />
                          Install
                        </span>{' '}
                        icon in the right side of the address bar (or open{' '}
                        <strong className="text-[#2E2D24]">Menu → Save and share → Install Maloxie</strong>).
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#3B392D] text-[#FAF8F6] text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        2
                      </span>
                      <div className="leading-relaxed">
                        In <strong className="text-[#2E2D24]">Safari on Mac</strong>, choose{' '}
                        <strong className="text-[#2E2D24]">File → Add to Dock</strong> in the menu bar.
                      </div>
                    </li>
                  </ol>
                )}
              </div>

              <p className="mt-4 pt-3 border-t border-[#D9D0CB]/80 text-xs text-[#6A6754] leading-relaxed">
                Once added, Maloxie opens full-screen without browser bars and keeps your cached recipes and meal plans ready offline.
              </p>

              <div className="mt-4 flex justify-end">
                <BubbleButton
                  variant="dark"
                  size="sm"
                  onClick={() => setGuideOpen(false)}
                >
                  Got it
                </BubbleButton>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl bg-[#2E2D24] border border-[#E4A88E]/50 px-3.5 py-2 text-xs font-medium text-[#FAF8F6] shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#E4A88E] shrink-0" />
      <span>Offline Mode — Cached recipes &amp; plans active</span>
    </div>
  );
};
