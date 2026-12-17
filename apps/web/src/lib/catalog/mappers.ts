import { Locale, ProductType } from '@tooly/contracts';
import type { ApiProduct, ApiProductVariant } from '../api/catalog';
import { DEMO_PLANS, DemoPlan } from './data';
import { resolveProductIconPath } from '../media/product-image';

export interface StorefrontVariant {
  id: string;
  slug: string;
  duration: string;
  durationLabel: Record<Locale, string>;
  priceTND: number;
  currency: string;
  isAvailable: boolean;
  isDemo: boolean;
  features: string[];
  restrictions: string[];
}

export interface StorefrontPlan extends Omit<DemoPlan, 'category' | 'duration' | 'productType'> {
  productId?: string;
  productType: ProductType;
  category: string;
  categoryName?: string;
  duration: string;
  deliveryMethodCode?: string;
  requiresPlayerId: boolean;
  playerIdLabel: Record<Locale, string>;
  playerIdPlaceholder: string;
  isDemo: boolean;
  isPublished?: boolean;
  isAvailable?: boolean;
  iconUrl?: string | null;
  resolvedIconUrl?: string | null;
  variants: StorefrontVariant[];
}

const DURATION_LABELS: Record<string, Record<Locale, string>> = {
  '1_month': { ar: 'شهر واحد', fr: '1 mois', en: '1 month' },
  '3_months': { ar: '3 أشهر', fr: '3 mois', en: '3 months' },
  '6_months': { ar: '6 أشهر', fr: '6 mois', en: '6 months' },
  '1_year': { ar: 'سنة كاملة', fr: '1 an', en: '1 year' },
  lifetime: { ar: 'مدى الحياة', fr: 'À vie', en: 'Lifetime' },
  '100_diamonds': { ar: '100 جوهرة (+10)', fr: '100 Diamants (+10)', en: '100 Diamonds (+10)' },
  '310_diamonds': { ar: '310 جوهرة (+31)', fr: '310 Diamants (+31)', en: '310 Diamonds (+31)' },
  '520_diamonds': { ar: '520 جوهرة (+52)', fr: '520 Diamants (+52)', en: '520 Diamonds (+52)' },
  '1060_diamonds': { ar: '1060 جوهرة (+106)', fr: '1060 Diamants (+106)', en: '1060 Diamonds (+106)' },
  '86_mlbb': { ar: '86 جوهرة MLBB', fr: '86 Diamants MLBB', en: '86 MLBB Diamonds' },
  '257_mlbb': { ar: '257 جوهرة MLBB', fr: '257 Diamants MLBB', en: '257 MLBB Diamonds' },
  '706_mlbb': { ar: '706 جوهرة MLBB', fr: '706 Diamants MLBB', en: '706 MLBB Diamonds' },
  '60_uc': { ar: '60 شدة PUBG UC', fr: '60 PUBG UC', en: '60 PUBG UC' },
  '325_uc': { ar: '325 شدة PUBG UC', fr: '325 PUBG UC', en: '325 PUBG UC' },
  '660_uc': { ar: '660 شدة PUBG UC', fr: '660 PUBG UC', en: '660 PUBG UC' },
  '1800_uc': { ar: '1800 شدة PUBG UC', fr: '1800 PUBG UC', en: '1800 PUBG UC' },
  '475_vp': { ar: '475 نقطة Valorant VP', fr: '475 Valorant VP', en: '475 Valorant VP' },
  '1000_vp': { ar: '1000 نقطة Valorant VP', fr: '1000 Valorant VP', en: '1000 Valorant VP' },
  '2050_vp': { ar: '2050 نقطة Valorant VP', fr: '2050 Valorant VP', en: '2050 Valorant VP' },
  '550_coins': { ar: '550 كوينز eFootball', fr: '550 Pièces eFootball', en: '550 eFootball Coins' },
  '1040_coins': { ar: '1040 كوينز eFootball', fr: '1040 Pièces eFootball', en: '1040 eFootball Coins' },
  '2130_coins': { ar: '2130 كوينز eFootball', fr: '2130 Pièces eFootball', en: '2130 eFootball Coins' },
  '800_robux': { ar: '800 روبوكس Roblox', fr: '800 Robux Roblox', en: '800 Roblox Robux' },
  '1700_robux': { ar: '1700 روبوكس Roblox', fr: '1700 Robux Roblox', en: '1700 Roblox Robux' },
};

const DEFAULT_PLAYER_ID_LABELS: Record<Locale, string> = {
  ar: 'معرف اللاعب في اللعبة (Player ID)',
  fr: 'Identifiant Joueur (Player ID)',
  en: 'In-Game Player ID',
};

const DELIVERY_METHOD_LABELS: Record<string, Record<Locale, string>> = {
  OFFLINE_TRANSFER: {
    ar: 'طلب عبر التحويل أو الدفع المحلي (تونس)',
    fr: 'Commande par transfert ou virement local (Tunisie)',
    en: 'Local transfer / Tunisia manual order confirmation',
  },
  MANUAL_SUPPORT: {
    ar: 'تفعيل يدوي سريع عبر دعم Tooly.tn',
    fr: 'Activation manuelle rapide via le support Tooly.tn',
    en: 'Fast manual activation via Tooly.tn support',
  },
  VOUCHER_CODE: {
    ar: 'تسليم كود تفعيل فوري عبر البريد',
    fr: 'Livraison d’un code d’activation par e-mail',
    en: 'Instant activation voucher code delivered by email',
  },
  DIRECT_PLAYER_ID: {
    ar: 'شحن مباشر وفوري عبر معرف اللاعب (Player ID)',
    fr: 'Recharge directe instantanée via ID Joueur',
    en: 'Instant Direct Top-Up via Player ID',
  },
  TEAM_INVITE: {
    ar: 'دعوة مساحة عمل رسمية على بريدك الشخصي',
    fr: 'Invitation officielle sur votre e-mail personnel',
    en: 'Official workspace invite sent to your email',
  },
  CREDENTIALS_PROVISION: {
    ar: 'إعداد وتسليم بيانات حساب مخصص وآمن',
    fr: 'Fourniture dédiée d’identifiants sécurisés',
    en: 'Dedicated provisioned account credentials',
  },
};

export function getDurationLabels(duration: string): Record<Locale, string> {
  if (DURATION_LABELS[duration]) {
    return DURATION_LABELS[duration];
  }
  const mlbbMatch = duration.match(/^(\d+)_mlbb$/i);
  if (mlbbMatch) {
    const qty = mlbbMatch[1];
    return {
      ar: `${qty} جوهرة MLBB`,
      fr: `${qty} Diamants MLBB`,
      en: `${qty} MLBB Diamonds`,
    };
  }
  const diamondMatch = duration.match(/^(\d+)_diamonds$/i);
  if (diamondMatch) {
    const qty = diamondMatch[1];
    return {
      ar: `${qty} جوهرة`,
      fr: `${qty} Diamants`,
      en: `${qty} Diamonds`,
    };
  }
  const readable = duration.replace(/_/g, ' ');
  return { ar: readable, fr: readable, en: readable };
}

export function getDeliveryMethodLabels(method: string): Record<Locale, string> {
  if (DELIVERY_METHOD_LABELS[method]) {
    return DELIVERY_METHOD_LABELS[method];
  }
  return { ar: method, fr: method, en: method };
}

function mapVariant(variant: ApiProductVariant): StorefrontVariant {
  return {
    id: variant.id,
    slug: variant.slug,
    duration: variant.duration,
    durationLabel: variant.durationLabels || getDurationLabels(variant.duration),
    priceTND: Number(variant.price),
    currency: variant.currency || 'TND',
    isAvailable: variant.isAvailable,
    isDemo: variant.isDemo,
    features: Array.isArray(variant.features) ? variant.features : [],
    restrictions: Array.isArray(variant.restrictions) ? variant.restrictions : [],
  };
}

export function mapApiProductToStorefrontPlan(
  product: ApiProduct,
  locale: Locale = 'ar',
): StorefrontPlan {
  const mappedVariants = product.variants.map(mapVariant);
  const availableVariants = mappedVariants.filter((v) => v.isAvailable);
  const primaryVariant = availableVariants[0] || mappedVariants[0];

  const duration = primaryVariant?.duration || '1_month';
  const durationLabel = primaryVariant?.durationLabel || getDurationLabels(duration);
  const deliveryLabels =
    product.deliveryMethodLabels || getDeliveryMethodLabels(product.deliveryMethod);

  const taglineText = product.tagline || '';
  const descText = product.description || '';
  const primaryFeatures = primaryVariant?.features || [];
  const primaryRestrictions = primaryVariant?.restrictions || [];

  const fillLocaleStrings = (value: string): Record<Locale, string> => ({
    ar: value,
    fr: value,
    en: value,
  });

  const fillLocaleLists = (list: string[]): Record<Locale, string[]> => ({
    ar: list,
    fr: list,
    en: list,
  });

  const productType: ProductType =
    product.productType === 'GAME_TOPUP' || product.categorySlug === 'gaming'
      ? 'GAME_TOPUP'
      : 'SUBSCRIPTION';

  const resolvedPlayerLabel: Record<Locale, string> = {
    ar: product.playerIdLabel?.ar || DEFAULT_PLAYER_ID_LABELS.ar,
    fr: product.playerIdLabel?.fr || DEFAULT_PLAYER_ID_LABELS.fr,
    en: product.playerIdLabel?.en || DEFAULT_PLAYER_ID_LABELS.en,
  };

  return {
    id: primaryVariant?.id || product.id,
    productId: product.id,
    productType,
    slug: product.slug,
    name: product.name || product.slug,
    provider: product.provider,
    category: product.categorySlug,
    categoryName: product.categoryName || product.categorySlug,
    tagline: fillLocaleStrings(taglineText),
    description: fillLocaleStrings(descText),
    duration,
    durationLabel,
    priceTND: primaryVariant?.priceTND ?? 0,
    deliveryMethodCode: product.deliveryMethod,
    deliveryMethod: deliveryLabels,
    requiresPlayerId: Boolean(product.requiresPlayerId),
    playerIdLabel: resolvedPlayerLabel,
    playerIdPlaceholder: product.playerIdPlaceholder || '1234567890',
    features: fillLocaleLists(primaryFeatures),
    restrictions: fillLocaleLists(primaryRestrictions),
    isFeatured: true,
    isDemo: product.isDemo,
    isPublished: product.isPublished,
    isAvailable: mappedVariants.some((v) => v.isAvailable),
    iconUrl: product.iconUrl ?? null,
    resolvedIconUrl: resolveProductIconPath(product.iconUrl, product.slug),
    variants: mappedVariants,
  };
}

export function mapDemoPlanToStorefrontPlan(
  plan: DemoPlan,
  locale: Locale,
): StorefrontPlan {
  const variant: StorefrontVariant = {
    id: plan.id,
    slug: `${plan.slug}-${plan.duration}`,
    duration: plan.duration,
    durationLabel: plan.durationLabel,
    priceTND: plan.priceTND,
    currency: 'TND',
    isAvailable: true,
    isDemo: true,
    features: plan.features[locale],
    restrictions: plan.restrictions[locale],
  };

  return {
    ...plan,
    productType: plan.productType || 'SUBSCRIPTION',
    requiresPlayerId: Boolean(plan.requiresPlayerId),
    playerIdLabel: plan.playerIdLabel || DEFAULT_PLAYER_ID_LABELS,
    playerIdPlaceholder: plan.playerIdPlaceholder || '1234567890',
    isDemo: true,
    isPublished: true,
    isAvailable: true,
    iconUrl: null,
    resolvedIconUrl: resolveProductIconPath(null, plan.slug),
    variants: [variant],
  };
}

export function getFallbackStorefrontPlans(locale: Locale = 'ar'): StorefrontPlan[] {
  return DEMO_PLANS.map((p) => mapDemoPlanToStorefrontPlan(p, locale));
}
