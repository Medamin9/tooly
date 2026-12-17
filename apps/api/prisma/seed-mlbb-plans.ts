import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables from root or local .env
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { PrismaClient, CatalogOptionKind, ProductType } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Multiplier rule requested by owner:
 * Price in TND = Price in USD * 4
 */
const USD_TO_TND_MULTIPLIER = 4;

interface MlbbPackSpec {
  diamonds: number;
  usd: number;
}

/**
 * Complete 40 Mobile Legends (MLBB) Diamond denominations from supplier table
 */
const MLBB_PACKS: readonly MlbbPackSpec[] = [
  // Screenshot 1 (55 -> 964 Diamonds)
  { diamonds: 55, usd: 0.87 },
  { diamonds: 86, usd: 1.34 },
  { diamonds: 165, usd: 2.55 },
  { diamonds: 172, usd: 2.66 },
  { diamonds: 257, usd: 3.88 },
  { diamonds: 275, usd: 4.10 },
  { diamonds: 343, usd: 5.21 },
  { diamonds: 344, usd: 5.31 },
  { diamonds: 429, usd: 6.53 },
  { diamonds: 430, usd: 6.64 },
  { diamonds: 514, usd: 7.75 },
  { diamonds: 516, usd: 7.95 },
  { diamonds: 565, usd: 8.40 },
  { diamonds: 600, usd: 9.10 },
  { diamonds: 602, usd: 9.29 },
  { diamonds: 706, usd: 10.46 },
  { diamonds: 792, usd: 11.80 },
  { diamonds: 878, usd: 13.11 },
  { diamonds: 963, usd: 14.33 },
  { diamonds: 964, usd: 14.44 },

  // Screenshot 2 (1050 -> 2797 Diamonds)
  { diamonds: 1050, usd: 15.76 },
  { diamonds: 1060, usd: 15.88 },
  { diamonds: 1136, usd: 17.10 },
  { diamonds: 1222, usd: 18.41 },
  { diamonds: 1308, usd: 19.75 },
  { diamonds: 1412, usd: 20.90 },
  { diamonds: 1498, usd: 22.23 },
  { diamonds: 1584, usd: 23.55 },
  { diamonds: 1670, usd: 24.89 },
  { diamonds: 1756, usd: 26.21 },
  { diamonds: 1842, usd: 27.54 },
  { diamonds: 1928, usd: 28.85 },
  { diamonds: 2195, usd: 31.59 },
  { diamonds: 2281, usd: 32.93 },
  { diamonds: 2367, usd: 34.25 },
  { diamonds: 2453, usd: 35.59 },
  { diamonds: 2539, usd: 36.90 },
  { diamonds: 2625, usd: 38.24 },
  { diamonds: 2711, usd: 39.55 },
  { diamonds: 2797, usd: 40.88 },
];

function computeTndPrice(usd: number): number {
  return Number((usd * USD_TO_TND_MULTIPLIER).toFixed(3));
}

async function seedMlbbPlans() {
  const forceUpdatePrices = process.argv.includes('--update-prices');

  console.log('💎 Mobile Legends (MLBB) Plans & Product Sync Script');
  console.log(
    `   Pricing Formula: USD × ${USD_TO_TND_MULTIPLIER} = TND (${forceUpdatePrices ? 'Mode: Add missing + update existing prices' : 'Mode: Add missing plans only, preserve existing'})`,
  );

  // 1. Ensure 'DIRECT_PLAYER_ID' delivery method option exists
  await prisma.catalogOption.upsert({
    where: {
      kind_code: {
        kind: CatalogOptionKind.DELIVERY_METHOD,
        code: 'DIRECT_PLAYER_ID',
      },
    },
    update: {},
    create: {
      kind: CatalogOptionKind.DELIVERY_METHOD,
      code: 'DIRECT_PLAYER_ID',
      labelAr: 'شحن مباشر وفوري عبر معرف اللاعب (Player ID)',
      labelFr: 'Recharge directe instantanée via ID Joueur',
      labelEn: 'Instant Direct Top-Up via Player ID',
      sortOrder: 6,
    },
  });

  // 2. Ensure 'gaming' category exists if product needs to be created
  let gamingCategory = await prisma.category.findUnique({
    where: { slug: 'gaming' },
  });

  if (!gamingCategory) {
    gamingCategory = await prisma.category.create({
      data: {
        slug: 'gaming',
        sortOrder: 7,
        isActive: true,
        imageUrl: '/images/categories/video.jpg',
      },
    });

    const catTrans = {
      ar: {
        name: 'شحن الألعاب والجواهر',
        description: 'شحن فوري لجواهر الألعاب والنقاط عبر معرف اللاعب بالدينار التونسي',
      },
      fr: {
        name: 'Recharge Jeux & Diamants',
        description: 'Recharge directe de diamants et points de jeux via Player ID en TND',
      },
      en: {
        name: 'Game Top-Up & Diamonds',
        description: 'Instant direct game diamonds and points recharge via Player ID in TND',
      },
    };

    for (const locale of ['ar', 'fr', 'en'] as const) {
      await prisma.localizedContent.upsert({
        where: {
          entityType_entityId_locale: {
            entityType: 'category',
            entityId: gamingCategory.id,
            locale,
          },
        },
        update: {},
        create: {
          entityType: 'category',
          entityId: gamingCategory.id,
          locale,
          name: catTrans[locale].name,
          description: catTrans[locale].description,
        },
      });
    }
    console.log('   + Created missing category: gaming');
  }

  // 3. Find existing Mobile Legends product (by slug or provider/name) or create if not exists
  let mlbbProduct = await prisma.product.findFirst({
    where: {
      OR: [
        { slug: 'mobile-legends-diamonds' },
        { slug: { contains: 'mobile-legend', mode: 'insensitive' } },
        { slug: { contains: 'mlbb', mode: 'insensitive' } },
        { provider: { equals: 'Moonton', mode: 'insensitive' } },
      ],
    },
    include: {
      variants: true,
    },
  });

  if (!mlbbProduct) {
    console.log('   + Mobile Legends product not found. Creating product...');
    mlbbProduct = await prisma.product.create({
      data: {
        slug: 'mobile-legends-diamonds',
        categoryId: gamingCategory.id,
        productType: ProductType.GAME_TOPUP,
        provider: 'Moonton',
        deliveryMethod: 'DIRECT_PLAYER_ID',
        requiresPlayerId: true,
        playerIdLabel: {
          ar: 'معرف اللاعب + رقم الزون (User ID & Zone ID)',
          fr: 'User ID + Zone ID (ex: 12345678 (1234))',
          en: 'User ID + Zone ID (e.g. 12345678 (1234))',
        },
        playerIdPlaceholder: '123456789 (2541)',
        isPublished: true,
        isDemo: false,
        sortOrder: 21,
        iconUrl: '/images/games/mlbb.svg',
      },
      include: {
        variants: true,
      },
    });

    const prodTranslations = {
      ar: {
        name: 'جواهر موبايل ليجند (Mobile Legends Diamonds)',
        tagline: 'شحن فوري ومباشر لجواهر MLBB عبر User ID و Zone ID بالدينار التونسي',
        description:
          'اشحن جواهر Mobile Legends: Bang Bang فوراً في تونس لشراء الأبطال، سكنات الـ Epic والـ Collector وتفعيل Starlight Member بكل أمان عبر رقم الحساب والـ Zone ID فقط بدون كلمة مرور.',
      },
      fr: {
        name: 'Mobile Legends (MLBB) — Diamants',
        tagline: 'Recharge instantanée Diamants MLBB via User ID et Zone ID en TND',
        description:
          'Obtenez vos Diamants Mobile Legends: Bang Bang instantanément en Tunisie pour débloquer vos héros, skins Epic/Collector et le pass Starlight en toute sécurité sans mot de passe.',
      },
      en: {
        name: 'Mobile Legends (MLBB) Diamonds',
        tagline: 'Instant direct MLBB Diamonds top-up via User ID and Zone ID in TND',
        description:
          'Top up Mobile Legends: Bang Bang Diamonds quickly in Tunisia to unlock heroes, Epic/Collector skins, and Starlight Membership safely using your User ID & Zone ID.',
      },
    };

    for (const locale of ['ar', 'fr', 'en'] as const) {
      await prisma.localizedContent.upsert({
        where: {
          entityType_entityId_locale: {
            entityType: 'product',
            entityId: mlbbProduct.id,
            locale,
          },
        },
        update: {},
        create: {
          entityType: 'product',
          entityId: mlbbProduct.id,
          locale,
          name: prodTranslations[locale].name,
          tagline: prodTranslations[locale].tagline,
          description: prodTranslations[locale].description,
        },
      });
    }
    console.log(`   ✅ Created product "${mlbbProduct.slug}" (${mlbbProduct.id})`);
  } else {
    console.log(
      `   ✔ Found existing Mobile Legends product: "${mlbbProduct.slug}" (existing variants: ${mlbbProduct.variants.length})`,
    );

    // Ensure product is properly marked as GAME_TOPUP with Player ID support without overwriting custom images/titles
    if (mlbbProduct.productType !== ProductType.GAME_TOPUP || !mlbbProduct.requiresPlayerId) {
      await prisma.product.update({
        where: { id: mlbbProduct.id },
        data: {
          productType: ProductType.GAME_TOPUP,
          requiresPlayerId: true,
          playerIdLabel: mlbbProduct.playerIdLabel ?? {
            ar: 'معرف اللاعب + رقم الزون (User ID & Zone ID)',
            fr: 'User ID + Zone ID (ex: 12345678 (1234))',
            en: 'User ID + Zone ID (e.g. 12345678 (1234))',
          },
          playerIdPlaceholder: mlbbProduct.playerIdPlaceholder || '123456789 (2541)',
        },
      });
    }
  }

  // 4. Upsert CatalogOption (DURATION) labels & insert missing PlanVariants
  let addedCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;

  for (let idx = 0; idx < MLBB_PACKS.length; idx++) {
    const pack = MLBB_PACKS[idx];
    const durationCode = `${pack.diamonds}_mlbb`;
    const variantSlug = `${mlbbProduct.slug}-${pack.diamonds}`;
    const legacySlug = `mlbb-${pack.diamonds}-diamonds`;
    const priceTnd = computeTndPrice(pack.usd);

    const labelAr = `${pack.diamonds} جوهرة MLBB`;
    const labelFr = `${pack.diamonds} Diamants MLBB`;
    const labelEn = `${pack.diamonds} MLBB Diamonds`;

    // Ensure duration option label exists in 3 languages
    await prisma.catalogOption.upsert({
      where: {
        kind_code: {
          kind: CatalogOptionKind.DURATION,
          code: durationCode,
        },
      },
      update: {
        labelAr,
        labelFr,
        labelEn,
        sortOrder: 100 + idx,
      },
      create: {
        kind: CatalogOptionKind.DURATION,
        code: durationCode,
        labelAr,
        labelFr,
        labelEn,
        sortOrder: 100 + idx,
      },
    });

    // Check if plan already exists on this product (by duration code, diamond number, or slug)
    const existingVariant = await prisma.planVariant.findFirst({
      where: {
        OR: [
          {
            productId: mlbbProduct.id,
            duration: {
              in: [
                durationCode,
                `${pack.diamonds}_diamonds`,
                `${pack.diamonds}`,
              ],
            },
          },
          { slug: variantSlug },
          { slug: legacySlug },
        ],
      },
    });

    const features = {
      ar: [
        `💎 ${pack.diamonds} جوهرة Mobile Legends رسمية`,
        '⚡ شحن فوري ومباشر (Instant) عبر User ID + Zone ID',
        '🔒 آمن 100% — بدون كلمة مرور أو بيانات دخول',
        '🇹🇳 دفع محلي بالدينار التونسي (D17 / Flouci / تحويل بنكي)',
      ],
      fr: [
        `💎 ${pack.diamonds} Diamants Mobile Legends officiels`,
        '⚡ Livraison instantanée (Instant) via User ID + Zone ID',
        '🔒 100% sécurisé — aucun mot de passe requis',
        '🇹🇳 Paiement local en Dinars Tunisiens (D17 / Flouci / Virement)',
      ],
      en: [
        `💎 ${pack.diamonds} Official Mobile Legends Diamonds`,
        '⚡ Instant direct top-up via User ID + Zone ID',
        '🔒 100% safe — no account password required',
        '🇹🇳 Local payment in Tunisian Dinars (TND)',
      ],
    };

    const restrictions = {
      ar: ['يرجى إدخال User ID متبوعاً بـ Zone ID بشكل صحيح قبل تأكيد الطلب'],
      fr: ['Veuillez vérifier votre User ID et Zone ID avant de confirmer la commande'],
      en: ['Please verify your User ID and Zone ID before confirming your order'],
    };

    if (existingVariant) {
      if (forceUpdatePrices) {
        await prisma.planVariant.update({
          where: { id: existingVariant.id },
          data: {
            price: priceTnd,
            currency: 'TND',
            isAvailable: true,
            isDemo: false,
          },
        });
        updatedCount++;
        console.log(
          `   ↻ Updated ${pack.diamonds} Diamonds ($${pack.usd.toFixed(2)} × 4) -> ${priceTnd.toFixed(2)} TND`,
        );
      } else {
        skippedCount++;
        console.log(
          `   • Skipped existing ${pack.diamonds} Diamonds (current: ${Number(existingVariant.price).toFixed(2)} TND | formula: ${priceTnd.toFixed(2)} TND)`,
        );
      }
      continue;
    }

    await prisma.planVariant.create({
      data: {
        productId: mlbbProduct.id,
        slug: variantSlug,
        duration: durationCode,
        price: priceTnd,
        currency: 'TND',
        isAvailable: true,
        isDemo: false,
        features,
        restrictions,
      },
    });

    addedCount++;
    console.log(
      `   + Added ${pack.diamonds} Diamonds ($${pack.usd.toFixed(2)} × 4) -> ${priceTnd.toFixed(2)} TND`,
    );
  }

  const finalCount = await prisma.planVariant.count({
    where: { productId: mlbbProduct.id },
  });

  console.log('\n==========================================================');
  console.log(`✅ Mobile Legends (MLBB) Plans Sync Complete!`);
  console.log(`   - Product Slug      : ${mlbbProduct.slug}`);
  console.log(`   - Newly Added Plans : ${addedCount}`);
  if (forceUpdatePrices) {
    console.log(`   - Updated Prices    : ${updatedCount}`);
  }
  console.log(`   - Existing Skipped  : ${skippedCount}`);
  console.log(`   - Total MLBB Plans  : ${finalCount}`);
  console.log('==========================================================');
}

seedMlbbPlans()
  .catch((err) => {
    console.error('❌ Failed to seed Mobile Legends plans:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
