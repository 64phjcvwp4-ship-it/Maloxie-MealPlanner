import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import MetallicPaint from '../../components/MetallicPaint';
import { BubbleButton } from './BubbleControls';
import { MaloxieMark, getCroppedMaloxieMaskSrc } from './MaloxieMark';

interface IntroAuthGateProps {
  logoSrc: string;
  authBusy: boolean;
  authReady: boolean;
  onGoogleSignIn: () => void;
  onUseDemo: () => void;
}

export const IntroAuthGate: React.FC<IntroAuthGateProps> = ({
  logoSrc,
  authBusy,
  authReady,
  onGoogleSignIn,
  onUseDemo,
}) => {
  const [maskSrc, setMaskSrc] = useState<string | null>(null);
  const [replayKey, setReplayKey] = useState(0);
  const textColRef = useRef<HTMLDivElement>(null);
  const emblemRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    getCroppedMaloxieMaskSrc(logoSrc).then((url) => {
      if (active) setMaskSrc(url);
    });
    return () => {
      active = false;
    };
  }, [logoSrc]);

  const handleReplay = useCallback(() => {
    setReplayKey((k) => k + 1);
  }, []);

  useEffect(() => {
    const textRoot = textColRef.current;
    const emblem = emblemRef.current;
    if (!textRoot) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const items = textRoot.querySelectorAll('.intro-stagger');
      gsap.fromTo(
        items,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
      if (emblem) {
        gsap.fromTo(
          emblem,
          { opacity: 0.72, scale: 0.94 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'transform',
          }
        );
      }
    }, textRoot);

    return () => ctx.revert();
  }, [replayKey]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        tag === 'BUTTON' ||
        tag === 'A'
      ) {
        return;
      }
      e.preventDefault();
      onUseDemo();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onUseDemo]);

  return (
    <div
      data-theme="dark"
      className="relative min-h-screen w-full flex flex-col justify-between px-5 sm:px-10 py-6 sm:py-8 text-[#FAF8F6]"
    >
      {/* Subtle peach radial halo behind the emblem */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_72%_48%,rgba(228,168,142,0.18)_0%,rgba(184,107,75,0.08)_36%,transparent_68%)]"
      />

      {/* Top Cover Bar */}
      <header className="relative z-10 max-w-6xl mx-auto w-full flex items-center justify-between gap-4">
        <div className="inline-flex items-center gap-3 font-display text-lg sm:text-xl font-bold tracking-[0.06em] uppercase text-[#FAF8F6]">
          <MaloxieMark className="h-8 w-auto" />
          <span>Maloxie</span>
        </div>

        <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#D9D0CB]/65">
          Weekly Meal System
        </span>
      </header>

      {/* Main Split Editorial Centerpiece */}
      <main className="relative z-10 max-w-6xl mx-auto w-full my-auto py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
        {/* Left Column: Sign-In & Demo Entry */}
        <div ref={textColRef} className="lg:col-span-6 space-y-5 text-left">
          <div className="intro-stagger inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#E4A88E]">
            <span className="inline-block w-7 h-px bg-[#E4A88E]/75" aria-hidden="true" />
            <span>Kitchen & Nutrition Studio</span>
          </div>

          <h1 className="intro-stagger font-display text-4xl sm:text-5xl lg:text-[3.65rem] font-bold tracking-tight leading-[1.06]">
            <span className="block text-[#FAF8F6]">Plan meals that</span>
            <span className="block text-[#E4A88E]">actually stick.</span>
          </h1>

          <p className="intro-stagger text-sm sm:text-base text-[#E5DFDA]/90 max-w-md leading-relaxed">
            Sign in to sync your weekly menus, imported web recipes, smart
            grocery lists, and macro targets across devices—or try the full
            interactive demo.
          </p>

          <div className="intro-stagger flex flex-wrap items-center gap-3 pt-2">
            <BubbleButton
              variant="terracotta"
              size="md"
              onClick={onGoogleSignIn}
              disabled={authBusy || !authReady}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="w-4 h-4 shrink-0"
              >
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.47-1.72 4.3-5.27 4.3-3.17 0-5.76-2.63-5.76-5.88s2.59-5.88 5.76-5.88c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.79 4.09 14.68 3.1 12.17 3.1 7.08 3.1 2.95 7.24 2.95 12.35s4.13 9.25 9.22 9.25c5.32 0 8.85-3.74 8.85-9.01 0-.61-.07-1.06-.15-1.49Z"
                />
              </svg>
              <span>{authBusy ? 'Signing in...' : 'Sign in with Google'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </BubbleButton>

            <BubbleButton
              variant="dark"
              size="md"
              onClick={onUseDemo}
              disabled={authBusy}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Use Demo</span>
            </BubbleButton>
          </div>

          <p className="intro-stagger text-xs text-[#D9D0CB]/70 flex items-center gap-1.5 pt-1">
            <Sparkles className="w-3.5 h-3.5 text-[#E4A88E] shrink-0" />
            <span>
              Google sign-in syncs privately to your account · Demo saves locally in your browser
            </span>
          </p>
        </div>

        {/* Right Column: Interactive MetallicPaint Liquid-Metal Emblem */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <button
            ref={emblemRef}
            type="button"
            onClick={handleReplay}
            aria-label="Replay Maloxie metallic paint logo reveal"
            title="Click the emblem to replay"
            className="group relative w-[270px] h-[230px] sm:w-[380px] sm:h-[310px] lg:w-[460px] lg:h-[370px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4A88E]/60 rounded-3xl"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle_at_center,rgba(228,168,142,0.22)_0%,rgba(46,45,36,0.45)_55%,transparent_75%)] blur-xl transition-opacity duration-300 group-hover:opacity-100 opacity-85"
            />
            <MetallicPaint
              key={replayKey}
              imageSrc={maskSrc ?? undefined}
              color="#E4A88E"
              backgroundColor="transparent"
              density={2.1}
              softness={0.08}
              dispersion={0.38}
              distortion={0.08}
              edgeBend={0.62}
              angle={70}
              speed={1.0}
              scale={0.82}
              mouseTilt={0.6}
              lightMode={false}
              intro
              dpr={1.5}
              style={{ width: '100%', height: '100%' }}
            />
          </button>
        </div>
      </main>

      {/* Bottom Cover Hints */}
      <footer className="relative z-10 max-w-6xl mx-auto w-full flex items-center justify-between text-[11px] font-mono text-[#D9D0CB]/60">
        <button
          type="button"
          onClick={handleReplay}
          className="hover:text-[#FAF8F6] transition-colors"
        >
          Click the emblem to replay
        </button>
        <button
          type="button"
          onClick={onUseDemo}
          className="hover:text-[#FAF8F6] transition-colors"
        >
          Press Enter for Demo
        </button>
      </footer>
    </div>
  );
};
