'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Gamepad2,
  Gem,
  ShieldCheck,
  Zap,
  Coins,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import type { Locale } from '@tooly/contracts';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { StorefrontPlan, StorefrontVariant } from '@/lib/catalog/mappers';
import { HoloCard, HoloPreset } from './HoloCard';
import { BlurText } from './BlurText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CtaArrow } from '@/components/ui/CtaArrow';
import { MobileCardCarousel } from '@/components/ui/MobileCardCarousel';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface GameThemeMeta {
  preset: HoloPreset;
  foilColor: string;
  accentText: string;
  accentSurface: string;
  accentBorder: string;
  currencyUnit: Record<Locale, string>;
}

const GAME_THEMES: Record<string, GameThemeMeta> = {
  'free-fire-diamonds': {
    preset: 'shards',
    foilColor: '#f97316',
    accentText: 'text-orange-700',
    accentSurface: 'bg-orange-50',
    accentBorder: 'border-orange-200',
    currencyUnit: { ar: 'جوهرة 💎', fr: 'Diamants 💎', en: 'Diamonds 💎' },
  },
  'mobile-legends-diamonds': {
    preset: 'bursts',
    foilColor: '#0284c7',
    accentText: 'text-sky-700',
    accentSurface: 'bg-sky-50',
    accentBorder: 'border-sky-200',
    currencyUnit: { ar: 'جوهرة MLBB', fr: 'Diamants MLBB', en: 'MLBB Diamonds' },
  },
  'pubg-mobile-uc': {
    preset: 'gold',
    foilColor: '#d97706',
    accentText: 'text-amber-800',
    accentSurface: 'bg-amber-50',
    accentBorder: 'border-amber-200',
    currencyUnit: { ar: 'شدات UC', fr: 'PUBG UC', en: 'PUBG UC' },
  },
  'valorant-points-vp': {
    preset: 'cosmos',
    foilColor: '#f52f3d',
    accentText: 'text-tooly-red',
    accentSurface: 'bg-tooly-soft-red',
    accentBorder: 'border-tooly-red/25',
    currencyUnit: { ar: 'نقاط VP', fr: 'Valorant VP', en: 'Valorant VP' },
  },
  'efootball-coins': {
    preset: 'gold',
    foilColor: '#059669',
    accentText: 'text-emerald-800',
    accentSurface: 'bg-emerald-50',
    accentBorder: 'border-emerald-200',
    currencyUnit: { ar: 'كوينز ⚽', fr: 'Pièces ⚽', en: 'Coins ⚽' },
  },
  'roblox-robux': {
    preset: 'bursts',
    foilColor: '#10b981',
    accentText: 'text-emerald-800',
    accentSurface: 'bg-emerald-50',
    accentBorder: 'border-emerald-200',
    currencyUnit: { ar: 'روبوكس Robux', fr: 'Robux', en: 'Robux' },
  },
};

const DEFAULT_GAME_THEME: GameThemeMeta = {
  preset: 'shards',
  foilColor: '#f52f3d',
  accentText: 'text-tooly-red',
  accentSurface: 'bg-tooly-soft-red',
  accentBorder: 'border-tooly-red/25',
  currencyUnit: { ar: 'رصيد فوري', fr: 'Recharge directe', en: 'Direct Top-Up' },
};

export interface GameDiamondShowcaseProps {
  games: StorefrontPlan[];
  locale: Locale;
  dict: Dictionary['gameRechargeSection'];
  currencyLabel: string;
}

export function GameDiamondShowcase({
  games,
  locale,
  dict,
  currencyLabel,
}: GameDiamondShowcaseProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const floatingGems = sectionRef.current?.querySelectorAll('.tooly-gem-float');
      if (floatingGems && floatingGems.length > 0) {
        gsap.to(floatingGems, {
          y: -10,
          rotation: 6,
          duration: 2.6,
          stagger: 0.35,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      const cards = cardsContainerRef.current?.querySelectorAll('.tooly-game-card');
      if (cards && cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 28, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.65,
            stagger: 0.09,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 82%',
              once: true,
            },
          },
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [games.length]);

  if (!games || games.length === 0) {
    return null;
  }

  const displayGames = games.slice(0, 6);

  return (
    <div ref={sectionRef} className="relative">
      {/* Subtle warm editorial backdrop glow */}
      <div
        aria-hidden="true"
        className="absolute -top-12 inset-x-4 h-72 bg-gradient-to-r from-tooly-red/10 via-amber-500/8 to-emerald-500/8 blur-3xl rounded-full pointer-events-none -z-10"
      />

      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 text-start">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2">
            <Badge variant="accent" size="sm" className="inline-flex items-center gap-1.5">
              <Gem className="w-3.5 h-3.5 text-tooly-red tooly-gem-float" />
              <BlurText
                as="span"
                text={dict.badge}
                delay={50}
                animateBy="words"
                direction="top"
                className="inline"
              />
            </Badge>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-ink tracking-tight leading-tight">
            <BlurText
              as="span"
              text={dict.titlePart1}
              delay={65}
              animateBy="words"
              direction="top"
              className="inline"
            />{' '}
            <span className="text-tooly-red underline decoration-tooly-red/30 underline-offset-8 inline">
              <BlurText
                as="span"
                text={dict.titleHighlight}
                delay={65}
                animateBy="words"
                direction="top"
                className="inline"
              />
            </span>
          </h2>

          <p className="text-xs sm:text-base text-muted leading-relaxed">
            {dict.subtitle}
          </p>

          {/* Trust & Instant Top-Up Guarantee Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-surface text-ink border border-line shadow-2xs">
              <Zap className="w-3.5 h-3.5 text-tooly-red" />
              <span>{dict.instantIdBadge}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{dict.noPasswordBadge}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-900 border border-amber-200">
              <Coins className="w-3.5 h-3.5 text-amber-600" />
              <span>{dict.tndBadge}</span>
            </span>
          </div>
        </div>

        {/* View All Games CTA */}
        <div className="shrink-0">
          <Link href={`/${locale}/catalog?tab=games`}>
            <Button variant="outline" size="md" className="w-full sm:w-auto gap-2 border-ink/20 hover:border-tooly-red">
              <Gamepad2 className="w-4 h-4 text-tooly-red" />
              <span>{dict.viewAllGamesCta}</span>
              <CtaArrow className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Responsive Animated Game Cards: Mobile Carousel -> Desktop 3-Column Editorial Grid */}
      <div ref={cardsContainerRef}>
        <MobileCardCarousel
          desktopBreakpoint="md"
          locale={locale}
          ariaLabel={dict.titlePart1}
        >
          {displayGames.map((game) => (
            <div key={game.productId || game.slug} className="tooly-game-card h-full">
              <GameDiamondCard
                game={game}
                locale={locale}
                dict={dict}
                currencyLabel={currencyLabel}
              />
            </div>
          ))}
        </MobileCardCarousel>
      </div>
    </div>
  );
}

function GameDiamondCard({
  game,
  locale,
  dict,
  currencyLabel,
}: {
  game: StorefrontPlan;
  locale: Locale;
  dict: Dictionary['gameRechargeSection'];
  currencyLabel: string;
}) {
  const availableVariants = game.variants.filter((v) => v.isAvailable);
  const variants = availableVariants.length > 0 ? availableVariants : game.variants;
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    variants[0]?.id || game.id,
  );

  const activeVariant: StorefrontVariant | undefined =
    variants.find((v) => v.id === selectedVariantId) || variants[0];

  const theme = GAME_THEMES[game.slug] || DEFAULT_GAME_THEME;
  const activePrice = activeVariant?.priceTND ?? game.priceTND;
  const checkoutVariantId = activeVariant?.id ?? game.id;

  return (
    <HoloCard
      preset={theme.preset}
      foilColor={theme.foilColor}
      intensity={0.32}
      scale={1.0}
      edgeSparkle={0.35}
      glare={0.12}
      opacity={0.55}
      radius={20}
      tiltMax={9}
      hoverScale={1.018}
      idle={false}
      className="h-full"
    >
      <article className="bg-surface rounded-card border border-line p-5 sm:p-6 flex flex-col justify-between h-full relative group shadow-2xs hover:shadow-md transition-shadow">
        <div>
          {/* Top Status & Currency Unit Row */}
          <div className="flex items-center justify-between gap-2 mb-4">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${theme.accentSurface} ${theme.accentText} ${theme.accentBorder}`}
            >
              <Gem className="w-3 h-3 shrink-0 tooly-gem-float" />
              <span>{theme.currencyUnit[locale]}</span>
            </span>

            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{game.requiresPlayerId ? 'Player ID' : 'Code'}</span>
            </span>
          </div>

          {/* Game Title, Publisher & Emblem */}
          <div className="flex items-center justify-between gap-3 mb-3 text-start">
            <div className="min-w-0 flex-1">
              <h3 className="text-base sm:text-lg font-extrabold text-ink group-hover:text-tooly-red transition-colors truncate">
                {game.name}
              </h3>
              <p className="text-xs text-muted font-medium flex items-center gap-1 truncate">
                <span>{game.provider}</span>
                <span>•</span>
                <span className="text-ink/70">{dict.playerIdDirectLabel}</span>
              </p>
            </div>

            {game.resolvedIconUrl ? (
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-control bg-paper border border-line p-1.5 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                <img
                  src={game.resolvedIconUrl}
                  alt={game.name}
                  className="w-full h-full object-contain"
                />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-control bg-tooly-soft-red border border-tooly-red/20 flex items-center justify-center text-tooly-red shrink-0">
                <Gamepad2 className="w-6 h-6" />
              </div>
            )}
          </div>

          {/* Tagline */}
          <p className="text-xs text-muted leading-relaxed mb-4 text-start line-clamp-2 min-h-[34px]">
            {game.tagline[locale]}
          </p>

          {/* Interactive Denomination Pills */}
          {variants.length > 0 && (
            <div className="mb-4 text-start">
              <span className="text-[11px] font-bold text-ink/75 block mb-2">
                {dict.selectPackLabel}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {variants.slice(0, 4).map((variant) => {
                  const isSelected = variant.id === checkoutVariantId;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`px-2.5 py-2 rounded-control border text-start transition-all duration-150 flex flex-col justify-between ${
                        isSelected
                          ? 'bg-tooly-soft-red/70 border-tooly-red text-ink shadow-2xs ring-1 ring-tooly-red/30'
                          : 'bg-paper/80 border-line text-muted hover:text-ink hover:border-ink/30'
                      }`}
                    >
                      <span className="text-[11px] font-bold text-ink truncate w-full">
                        {variant.durationLabel[locale]}
                      </span>
                      <span
                        className={`text-[11px] font-mono font-extrabold mt-0.5 ${
                          isSelected ? 'text-tooly-red' : 'text-ink/80'
                        }`}
                      >
                        {variant.priceTND} {currencyLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Price Bar & Instant Checkout CTA */}
        <div className="pt-3.5 border-t border-line space-y-3 relative z-10">
          <div className="flex items-baseline justify-between bg-paper px-3.5 py-2.5 rounded-control border border-line">
            <div className="text-start">
              <span className="text-[10px] font-semibold text-muted block">
                {activeVariant?.durationLabel[locale] || dict.startingFrom}
              </span>
              <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                <CheckCircle2 className="w-3 h-3 shrink-0" />
                <span>{dict.noPasswordBadge}</span>
              </div>
            </div>
            <div className="text-end">
              <span className="text-xl sm:text-2xl font-extrabold text-ink font-mono">
                {activePrice}
              </span>
              <span className="text-xs font-bold text-tooly-red ms-1">
                {currencyLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/${locale}/product/${game.slug}`}
              className="shrink-0"
              aria-label={game.name}
            >
              <Button variant="outline" size="sm" className="px-3 py-2.5">
                <Eye className="w-4 h-4" />
              </Button>
            </Link>

            <Link
              href={`/${locale}/checkout?plan=${encodeURIComponent(game.slug)}&variant=${encodeURIComponent(checkoutVariantId)}`}
              className="flex-1"
            >
              <Button variant="primary" size="sm" className="w-full py-2.5 gap-1.5">
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{dict.rechargeNowCta}</span>
                <CtaArrow className="w-3.5 h-3.5 shrink-0" />
              </Button>
            </Link>
          </div>
        </div>
      </article>
    </HoloCard>
  );
}

export default GameDiamondShowcase;
