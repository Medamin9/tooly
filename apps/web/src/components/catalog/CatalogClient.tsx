'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, Filter, ArrowLeft, X, Gamepad2, Layers, Sparkles } from 'lucide-react';
import { Locale, ProductType } from '@tooly/contracts';
import { dictionaries } from '@/lib/i18n/dictionaries';
import type { ApiCatalogOption, ApiCategory } from '@/lib/api/catalog';
import type { StorefrontPlan } from '@/lib/catalog/mappers';
import { PlanCard } from '@/components/catalog/PlanCard';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/States';

export function CatalogClient({
  locale,
  plans,
  categories: apiCategories,
  durations: apiDurations = [],
}: {
  locale: Locale;
  plans: StorefrontPlan[];
  categories: ApiCategory[];
  durations?: ApiCatalogOption[];
}) {
  const dict = dictionaries[locale];
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const urlTab = searchParams.get('tab');
  const initialTab: ProductType =
    urlTab === 'games' ||
    urlTab === 'GAME_TOPUP' ||
    initialCategory === 'gaming'
      ? 'GAME_TOPUP'
      : 'SUBSCRIPTION';

  const [activeTab, setActiveTab] = useState<ProductType>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialTab === 'GAME_TOPUP' && initialCategory === 'gaming'
      ? 'all'
      : initialCategory,
  );
  const [selectedGameSlug, setSelectedGameSlug] = useState<string>('all');
  const [selectedDuration, setSelectedDuration] = useState<string>('all');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    const catParam = searchParams.get('category') || 'all';
    if (tabParam === 'games' || tabParam === 'GAME_TOPUP' || catParam === 'gaming') {
      setActiveTab('GAME_TOPUP');
      setSelectedCategory('all');
      setSelectedGameSlug('all');
      setSelectedDuration('all');
    } else if (tabParam === 'subscriptions' || tabParam === 'SUBSCRIPTION') {
      setActiveTab('SUBSCRIPTION');
      setSelectedCategory(catParam === 'gaming' ? 'all' : catParam);
      setSelectedGameSlug('all');
    }
  }, [searchParams]);

  const subscriptionCount = useMemo(
    () => plans.filter((p) => (p.productType || 'SUBSCRIPTION') === 'SUBSCRIPTION').length,
    [plans],
  );
  const gameTopupCount = useMemo(
    () => plans.filter((p) => p.productType === 'GAME_TOPUP').length,
    [plans],
  );

  const tabPlans = useMemo(
    () =>
      plans.filter(
        (plan) => (plan.productType || 'SUBSCRIPTION') === activeTab,
      ),
    [plans, activeTab],
  );

  // Expand into separate per-variant cards with their own price whenever a specific
  // category, duration/pack, or quick-filter game is selected.
  const isVariantExpandedMode =
    (activeTab === 'SUBSCRIPTION' && selectedCategory !== 'all') ||
    (activeTab === 'GAME_TOPUP' && selectedGameSlug !== 'all') ||
    selectedDuration !== 'all';

  const filteredPlans = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matchingProducts = tabPlans.filter((plan) => {
      const matchesSearch =
        query === '' ||
        plan.name.toLowerCase().includes(query) ||
        plan.provider.toLowerCase().includes(query) ||
        plan.tagline[locale].toLowerCase().includes(query) ||
        plan.variants.some((v) =>
          v.durationLabel[locale].toLowerCase().includes(query),
        );

      const matchesCategory =
        activeTab === 'GAME_TOPUP'
          ? selectedGameSlug === 'all' || plan.slug === selectedGameSlug
          : selectedCategory === 'all' || plan.category === selectedCategory;

      const matchesDuration =
        selectedDuration === 'all' ||
        plan.duration === selectedDuration ||
        plan.variants.some((v) => v.duration === selectedDuration && v.isAvailable);

      return matchesSearch && matchesCategory && matchesDuration;
    });

    if (!isVariantExpandedMode) {
      return matchingProducts;
    }

    // Flatten each matching product into distinct cards for every available plan variant
    const expandedCards: Array<StorefrontPlan & { cardKey?: string }> = [];

    for (const plan of matchingProducts) {
      const candidateVariants =
        plan.variants && plan.variants.length > 0
          ? plan.variants.filter((v) => {
              if (!v.isAvailable && plan.variants.some((av) => av.isAvailable)) {
                return false;
              }
              if (selectedDuration !== 'all' && v.duration !== selectedDuration) {
                return false;
              }
              return true;
            })
          : [];

      if (candidateVariants.length === 0) {
        expandedCards.push({
          ...plan,
          cardKey: `${plan.productId || plan.slug}-primary`,
        });
        continue;
      }

      for (const variant of candidateVariants) {
        const variantFeatures =
          variant.features && variant.features.length > 0
            ? { ar: variant.features, fr: variant.features, en: variant.features }
            : plan.features;
        const variantRestrictions =
          variant.restrictions && variant.restrictions.length > 0
            ? {
                ar: variant.restrictions,
                fr: variant.restrictions,
                en: variant.restrictions,
              }
            : plan.restrictions;

        expandedCards.push({
          ...plan,
          id: variant.id,
          cardKey: `${plan.productId || plan.slug}-${variant.id}`,
          duration: variant.duration,
          durationLabel: variant.durationLabel,
          priceTND: variant.priceTND,
          isAvailable: variant.isAvailable,
          isDemo: variant.isDemo,
          features: variantFeatures,
          restrictions: variantRestrictions,
          // Scoped to this single variant so each card displays its own exact plan & price
          variants: [variant],
        });
      }
    }

    return expandedCards;
  }, [
    tabPlans,
    activeTab,
    searchQuery,
    selectedCategory,
    selectedGameSlug,
    selectedDuration,
    isVariantExpandedMode,
    locale,
  ]);

  const categoryOptions = useMemo(() => {
    const filteredCats = apiCategories.filter((cat) =>
      activeTab === 'GAME_TOPUP' ? cat.slug === 'gaming' : cat.slug !== 'gaming',
    );
    const mapped = filteredCats.map((cat) => ({
      key: cat.slug,
      label: cat.name || cat.slug,
    }));
    return [{ key: 'all', label: dict.common.allCategories }, ...mapped];
  }, [apiCategories, activeTab, dict.common.allCategories]);

  const durations = useMemo(() => {
    const usedDurationCodes = new Set<string>();
    tabPlans.forEach((p) => {
      usedDurationCodes.add(p.duration);
      p.variants.forEach((v) => {
        if (v.isAvailable) usedDurationCodes.add(v.duration);
      });
    });

    const filteredApiDurations = apiDurations.filter((opt) =>
      usedDurationCodes.size > 0 ? usedDurationCodes.has(opt.code) : true,
    );

    const mapped =
      filteredApiDurations.length > 0
        ? filteredApiDurations.map((opt) => ({
            key: opt.code,
            label: opt.labels?.[locale] || opt.label || opt.code,
          }))
        : activeTab === 'GAME_TOPUP'
          ? Array.from(usedDurationCodes).map((code) => ({
              key: code,
              label:
                tabPlans
                  .flatMap((p) => p.variants)
                  .find((v) => v.duration === code)?.durationLabel[locale] || code,
            }))
          : [
              { key: '1_month', label: dict.catalogPage.oneMonth },
              { key: '3_months', label: dict.catalogPage.threeMonths },
              {
                key: '6_months',
                label: locale === 'ar' ? '6 أشهر' : locale === 'fr' ? '6 mois' : '6 months',
              },
              { key: '1_year', label: dict.catalogPage.oneYear },
            ];
    const allLabel =
      activeTab === 'GAME_TOPUP'
        ? dict.catalogPage.allPacks
        : dict.catalogPage.allDurations;
    return [{ key: 'all', label: allLabel }, ...mapped];
  }, [apiDurations, tabPlans, activeTab, dict.catalogPage, locale]);

  const handleSwitchTab = (nextTab: ProductType) => {
    setActiveTab(nextTab);
    setSelectedCategory('all');
    setSelectedGameSlug('all');
    setSelectedDuration('all');
    setSearchQuery('');
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedGameSlug('all');
    setSelectedDuration('all');
  };

  const hasDemoPlans = plans.some((p) => p.isDemo);

  return (
    <main className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      {/* Page Header */}
      <div className="mb-10 text-start">
        <div className="flex items-center gap-2 mb-3">
          <Link
            href={`/${locale}`}
            className="text-xs text-muted hover:text-ink flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
            <span>{dict.common.back}</span>
          </Link>
          <span className="text-line">/</span>
          <span className="text-xs font-semibold text-tooly-red">{dict.nav.catalog}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-ink mb-2">
              {dict.catalogPage.title}
            </h1>
            <p className="text-sm text-muted">{dict.catalogPage.subtitle}</p>
          </div>
          {hasDemoPlans && (
            <Badge variant="demo" size="md">
              {dict.common.demoBadge}
            </Badge>
          )}
        </div>
      </div>

      {/* Primary Mode Tabs: Digital Subscriptions vs. Game Top-Up & Diamonds */}
      <div
        role="tablist"
        aria-label={dict.catalogPage.title}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 p-1.5 bg-surface rounded-card border border-line shadow-2xs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'SUBSCRIPTION'}
          onClick={() => handleSwitchTab('SUBSCRIPTION')}
          className={`flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-control text-start transition-all duration-200 ${
            activeTab === 'SUBSCRIPTION'
              ? 'bg-ink text-surface shadow-sm'
              : 'bg-paper/60 text-ink hover:bg-paper border border-transparent hover:border-line'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-control flex items-center justify-center shrink-0 ${
                activeTab === 'SUBSCRIPTION'
                  ? 'bg-surface/15 text-surface'
                  : 'bg-tooly-soft-red text-tooly-red'
              }`}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-extrabold truncate">
                {dict.catalogPage.tabSubscriptions}
              </div>
              <div
                className={`text-[11px] truncate ${
                  activeTab === 'SUBSCRIPTION' ? 'text-surface/75' : 'text-muted'
                }`}
              >
                {dict.catalogPage.tabSubscriptionsSub}
              </div>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-mono font-extrabold shrink-0 ${
              activeTab === 'SUBSCRIPTION'
                ? 'bg-surface text-ink'
                : 'bg-surface text-muted border border-line'
            }`}
          >
            {subscriptionCount}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'GAME_TOPUP'}
          onClick={() => handleSwitchTab('GAME_TOPUP')}
          className={`flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-control text-start transition-all duration-200 ${
            activeTab === 'GAME_TOPUP'
              ? 'bg-tooly-red text-surface shadow-sm'
              : 'bg-paper/60 text-ink hover:bg-paper border border-transparent hover:border-line'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-control flex items-center justify-center shrink-0 ${
                activeTab === 'GAME_TOPUP'
                  ? 'bg-surface/20 text-surface'
                  : 'bg-tooly-soft-red text-tooly-red'
              }`}
            >
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-extrabold truncate">
                {dict.catalogPage.tabGameTopups}
              </div>
              <div
                className={`text-[11px] truncate ${
                  activeTab === 'GAME_TOPUP' ? 'text-surface/85' : 'text-muted'
                }`}
              >
                {dict.catalogPage.tabGameTopupsSub}
              </div>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-mono font-extrabold shrink-0 ${
              activeTab === 'GAME_TOPUP'
                ? 'bg-surface text-tooly-red'
                : 'bg-tooly-soft-red text-tooly-red border border-tooly-red/20'
            }`}
          >
            {gameTopupCount}
          </span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-surface p-4 sm:p-6 rounded-card border border-line mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search Input */}
          <div className={`${activeTab === 'GAME_TOPUP' ? 'md:col-span-8' : 'md:col-span-6'} relative`}>
            <Search className="w-4 h-4 text-muted absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeTab === 'GAME_TOPUP'
                  ? locale === 'ar'
                    ? 'ابحث عن لعبة أو بطاقة شحن (Free Fire, PUBG, Valorant, MLBB)...'
                    : locale === 'fr'
                      ? 'Rechercher un jeu (Free Fire, PUBG, Valorant, MLBB)...'
                      : 'Search for a game (Free Fire, PUBG, Valorant, MLBB)...'
                  : dict.common.searchPlaceholder
              }
              className="w-full ps-10 pe-4 py-2.5 bg-paper text-ink text-sm rounded-control border border-line focus:outline-none focus:border-tooly-red focus:ring-1 focus:ring-tooly-red transition-colors text-start"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Dropdown (Subscriptions tab) */}
          {activeTab === 'SUBSCRIPTION' && (
            <div className="md:col-span-3">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-paper text-ink text-sm rounded-control border border-line focus:outline-none focus:border-tooly-red transition-colors text-start"
              >
                {categoryOptions.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Duration / Pack Denomination Dropdown */}
          <div className={activeTab === 'GAME_TOPUP' ? 'md:col-span-4' : 'md:col-span-3'}>
            <select
              value={selectedDuration}
              onChange={(e) => setSelectedDuration(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-paper text-ink text-sm rounded-control border border-line focus:outline-none focus:border-tooly-red transition-colors text-start"
            >
              {durations.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Filter Pills: Categories for Subscriptions, Popular Games for Game Top-Up */}
        {activeTab === 'SUBSCRIPTION' ? (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="text-muted font-medium shrink-0 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              <span>{dict.catalogPage.quickFilter}</span>
            </span>
            {categoryOptions.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCategory(cat.key)}
                className={`px-3 py-1 rounded-full border transition-colors shrink-0 ${
                  selectedCategory === cat.key
                    ? 'bg-ink text-surface border-ink font-semibold'
                    : 'bg-paper text-muted border-line hover:text-ink'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="text-muted font-medium shrink-0 flex items-center gap-1">
              <Gamepad2 className="w-3.5 h-3.5 text-tooly-red" />
              <span>{dict.catalogPage.quickFilter}</span>
            </span>
            <button
              type="button"
              onClick={() => setSelectedGameSlug('all')}
              className={`px-3 py-1 rounded-full border transition-colors shrink-0 ${
                selectedGameSlug === 'all'
                  ? 'bg-tooly-red text-surface border-tooly-red font-semibold'
                  : 'bg-paper text-muted border-line hover:text-ink'
              }`}
            >
              {locale === 'ar' ? 'كل الألعاب' : locale === 'fr' ? 'Tous les jeux' : 'All Games'}
            </button>
            {tabPlans.map((game) => (
              <button
                key={game.slug}
                type="button"
                onClick={() =>
                  setSelectedGameSlug((prev) =>
                    prev === game.slug ? 'all' : game.slug,
                  )
                }
                className={`px-3 py-1 rounded-full border transition-colors shrink-0 ${
                  selectedGameSlug === game.slug
                    ? 'bg-ink text-surface border-ink font-semibold'
                    : 'bg-paper text-muted border-line hover:text-ink'
                }`}
              >
                {game.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between mb-6 text-xs text-muted font-medium">
        <span>
          {dict.catalogPage.showing}{' '}
          <strong className="text-ink">{filteredPlans.length}</strong>{' '}
          {activeTab === 'GAME_TOPUP' && !isVariantExpandedMode
            ? dict.catalogPage.gameFoundCount
            : dict.catalogPage.foundCount}
        </span>
        {(searchQuery ||
          selectedCategory !== 'all' ||
          selectedGameSlug !== 'all' ||
          selectedDuration !== 'all') && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-tooly-red hover:underline font-semibold"
          >
            {dict.catalogPage.resetFilters}
          </button>
        )}
      </div>

      {/* Product Plans Grid or Empty State: 2 columns on mobile, scaling up to 4 on xl desktop */}
      {filteredPlans.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 items-stretch">
          {filteredPlans.map((plan) => (
            <PlanCard
              key={(plan as StorefrontPlan & { cardKey?: string }).cardKey || `${plan.productId || plan.slug}-${plan.id}`}
              plan={plan}
              locale={locale}
              showVariantInTitle={isVariantExpandedMode}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title={dict.common.noResults}
          description={dict.catalogPage.emptySearchDesc}
          actionText={dict.catalogPage.resetFilters}
          onAction={resetFilters}
        />
      )}
    </main>
  );
}

