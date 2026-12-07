import { PrismaClient, CatalogOptionKind, ProductType } from '@prisma/client';

const prisma = new PrismaClient();

async function seedGameTopups() {
  console.log('💎 Upserting Game Top-Up & Diamond Recharge catalog (non-destructive)...');

  // 1. Upsert game denomination options & delivery method
  const gameDurations = [
    { code: '100_diamonds', labelAr: '100 جوهرة (+10 مكافأة)', labelFr: '100 Diamants (+10 Bonus)', labelEn: '100 Diamonds (+10 Bonus)', sortOrder: 20 },
    { code: '310_diamonds', labelAr: '310 جوهرة (+31 مكافأة)', labelFr: '310 Diamants (+31 Bonus)', labelEn: '310 Diamonds (+31 Bonus)', sortOrder: 21 },
    { code: '520_diamonds', labelAr: '520 جوهرة (+52 مكافأة)', labelFr: '520 Diamants (+52 Bonus)', labelEn: '520 Diamonds (+52 Bonus)', sortOrder: 22 },
    { code: '1060_diamonds', labelAr: '1060 جوهرة (+106 مكافأة)', labelFr: '1060 Diamants (+106 Bonus)', labelEn: '1060 Diamonds (+106 Bonus)', sortOrder: 23 },
    { code: '2180_diamonds', labelAr: '2180 جوهرة (+218 مكافأة)', labelFr: '2180 Diamants (+218 Bonus)', labelEn: '2180 Diamonds (+218 Bonus)', sortOrder: 24 },
    { code: '86_mlbb', labelAr: '86 جوهرة MLBB', labelFr: '86 Diamants MLBB', labelEn: '86 MLBB Diamonds', sortOrder: 25 },
    { code: '257_mlbb', labelAr: '257 جوهرة MLBB', labelFr: '257 Diamants MLBB', labelEn: '257 MLBB Diamonds', sortOrder: 26 },
    { code: '706_mlbb', labelAr: '706 جوهرة MLBB', labelFr: '706 Diamants MLBB', labelEn: '706 MLBB Diamonds', sortOrder: 27 },
    { code: '60_uc', labelAr: '60 شدة PUBG UC', labelFr: '60 PUBG UC', labelEn: '60 PUBG UC', sortOrder: 28 },
    { code: '325_uc', labelAr: '325 شدة PUBG UC', labelFr: '325 PUBG UC', labelEn: '325 PUBG UC', sortOrder: 29 },
    { code: '660_uc', labelAr: '660 شدة PUBG UC', labelFr: '660 PUBG UC', labelEn: '660 PUBG UC', sortOrder: 30 },
    { code: '1800_uc', labelAr: '1800 شدة PUBG UC', labelFr: '1800 PUBG UC', labelEn: '1800 PUBG UC', sortOrder: 31 },
    { code: '475_vp', labelAr: '475 نقطة Valorant VP', labelFr: '475 Valorant Points (VP)', labelEn: '475 Valorant Points (VP)', sortOrder: 32 },
    { code: '1000_vp', labelAr: '1000 نقطة Valorant VP', labelFr: '1000 Valorant Points (VP)', labelEn: '1000 Valorant Points (VP)', sortOrder: 33 },
    { code: '2050_vp', labelAr: '2050 نقطة Valorant VP', labelFr: '2050 Valorant Points (VP)', labelEn: '2050 Valorant Points (VP)', sortOrder: 34 },
    { code: '550_coins', labelAr: '550 كوينز eFootball', labelFr: '550 Pièces eFootball', labelEn: '550 eFootball Coins', sortOrder: 35 },
    { code: '1040_coins', labelAr: '1040 كوينز eFootball', labelFr: '1040 Pièces eFootball', labelEn: '1040 eFootball Coins', sortOrder: 36 },
    { code: '2130_coins', labelAr: '2130 كوينز eFootball', labelFr: '2130 Pièces eFootball', labelEn: '2130 eFootball Coins', sortOrder: 37 },
    { code: '800_robux', labelAr: '800 روبوكس Roblox', labelFr: '800 Robux Roblox', labelEn: '800 Roblox Robux', sortOrder: 38 },
    { code: '1700_robux', labelAr: '1700 روبوكس Roblox', labelFr: '1700 Robux Roblox', labelEn: '1700 Roblox Robux', sortOrder: 39 },
  ];

  for (const opt of gameDurations) {
    await prisma.catalogOption.upsert({
      where: { kind_code: { kind: CatalogOptionKind.DURATION, code: opt.code } },
      update: { labelAr: opt.labelAr, labelFr: opt.labelFr, labelEn: opt.labelEn, sortOrder: opt.sortOrder },
      create: {
        kind: CatalogOptionKind.DURATION,
        code: opt.code,
        labelAr: opt.labelAr,
        labelFr: opt.labelFr,
        labelEn: opt.labelEn,
        sortOrder: opt.sortOrder,
      },
    });
  }

  await prisma.catalogOption.upsert({
    where: { kind_code: { kind: CatalogOptionKind.DELIVERY_METHOD, code: 'DIRECT_PLAYER_ID' } },
    update: {
      labelAr: 'شحن مباشر وفوري عبر معرف اللاعب (Player ID)',
      labelFr: 'Recharge directe instantanée via ID Joueur',
      labelEn: 'Instant Direct Top-Up via Player ID',
    },
    create: {
      kind: CatalogOptionKind.DELIVERY_METHOD,
      code: 'DIRECT_PLAYER_ID',
      labelAr: 'شحن مباشر وفوري عبر معرف اللاعب (Player ID)',
      labelFr: 'Recharge directe instantanée via ID Joueur',
      labelEn: 'Instant Direct Top-Up via Player ID',
      sortOrder: 6,
    },
  });

  // 2. Upsert Gaming Category
  const gamingCategory = await prisma.category.upsert({
    where: { slug: 'gaming' },
    update: { isActive: true },
    create: {
      slug: 'gaming',
      sortOrder: 7,
      isActive: true,
      imageUrl: '/images/categories/video.jpg',
    },
  });

  const catTranslations = {
    ar: { name: 'شحن الألعاب والجواهر', description: 'شحن فوري لجواهر الألعاب والنقاط عبر معرف اللاعب بالدينار التونسي' },
    fr: { name: 'Recharge Jeux & Diamants', description: 'Recharge directe de diamants et points de jeux via Player ID en TND' },
    en: { name: 'Game Top-Up & Diamonds', description: 'Instant direct game diamonds and points recharge via Player ID in TND' },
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
      update: {
        name: catTranslations[locale].name,
        description: catTranslations[locale].description,
      },
      create: {
        entityType: 'category',
        entityId: gamingCategory.id,
        locale,
        name: catTranslations[locale].name,
        description: catTranslations[locale].description,
      },
    });
  }

  // 3. Upsert Game Top-Up Products
  const games = [
    {
      slug: 'free-fire-diamonds',
      provider: 'Garena',
      deliveryMethod: 'DIRECT_PLAYER_ID',
      requiresPlayerId: true,
      playerIdLabel: {
        ar: 'معرف لاعب فري فاير (Free Fire Player ID)',
        fr: 'ID Joueur Free Fire (Player ID)',
        en: 'Free Fire Player ID',
      },
      playerIdPlaceholder: '1984726510',
      sortOrder: 20,
      iconUrl: '/images/games/freefire.svg',
      translations: {
        ar: {
          name: 'شحن جواهر فري فاير (Free Fire Diamonds)',
          tagline: 'شحن فوري ومباشر عبر الـ ID بدون كلمة مرور بالدينار التونسي',
          description:
            'اشحن جواهر Garena Free Fire مباشرة في حسابك عبر معرف اللاعب (Player ID) فقط دون الحاجة لمشاركة أي بيانات دخول. مثالي لشراء الـ Booyah Pass والأزياء والأسلحة النادرة بتسليم سريع وآمن بالدينار التونسي.',
        },
        fr: {
          name: 'Free Fire — Recharge Diamants',
          tagline: 'Recharge instantanée par ID Joueur sans mot de passe en Dinars Tunisiens',
          description:
            'Rechargez vos Diamants Garena Free Fire directement sur votre compte grâce à votre Player ID uniquement, sans partager vos identifiants. Idéal pour débloquer le Booyah Pass, les skins exclusifs et événements.',
        },
        en: {
          name: 'Free Fire Diamonds Top-Up',
          tagline: 'Instant direct recharge via Player ID without password in TND',
          description:
            'Top up Garena Free Fire Diamonds directly to your account using only your Player ID—no login credentials required. Unlock Booyah Pass, rare skins, and bundles safely in Tunisian Dinars.',
        },
      },
      variants: [
        {
          slug: 'free-fire-100-diamonds',
          duration: '100_diamonds',
          price: 4.5,
          features: {
            ar: ['💎 100 جوهرة أصلية + 10 جواهر مكافأة مجانية', '⚡ شحن فوري مباشر عبر Player ID فقط', '🔒 لا نطلب كلمة المرور أو بيانات الحساب إطلاقاً', '🇹🇳 دفع سهل بالدينار التونسي (D17 / Flouci / تحويل)'],
            fr: ['💎 100 Diamants officiels + 10 Diamants bonus', '⚡ Crédit direct et rapide via Player ID uniquement', '🔒 Aucun mot de passe requis pour la recharge', '🇹🇳 Paiement local en Dinars Tunisiens (D17 / Flouci)'],
            en: ['💎 100 Official Diamonds + 10 Bonus Diamonds', '⚡ Fast direct top-up via Player ID only', '🔒 Zero account password or login required', '🇹🇳 Easy local payment in Tunisian Dinars (TND)'],
          },
          restrictions: {
            ar: ['يرجى التأكد من صحة معرف اللاعب (Player ID) قبل تأكيد الطلب'],
            fr: ['Vérifiez attentivement votre Player ID avant de valider la commande'],
            en: ['Please double-check your Player ID before confirming the order'],
          },
        },
        {
          slug: 'free-fire-310-diamonds',
          duration: '310_diamonds',
          price: 12.5,
          features: {
            ar: ['💎 310 جوهرة أصلية + 31 جوهرة مكافأة مجانية', '🔥 كافية لتفعيل Booyah Pass الشهري', '⚡ شحن مباشر عبر Player ID في دقائق', '🛡️ ضمان وصول الرصيد 100% من Tooly.tn'],
            fr: ['💎 310 Diamants officiels + 31 Diamants bonus', '🔥 Idéal pour débloquer le Booyah Pass mensuel', '⚡ Livraison directe sur votre ID en quelques minutes', '🛡️ Garantie de réception 100% par Tooly.tn'],
            en: ['💎 310 Official Diamonds + 31 Bonus Diamonds', '🔥 Enough to unlock the monthly Booyah Pass', '⚡ Direct Player ID delivery within minutes', '🛡️ 100% delivery guarantee by Tooly.tn'],
          },
          restrictions: {
            ar: ['يرجى التأكد من صحة معرف اللاعب (Player ID) قبل تأكيد الطلب'],
            fr: ['Vérifiez attentivement votre Player ID avant de valider la commande'],
            en: ['Please double-check your Player ID before confirming the order'],
          },
        },
        {
          slug: 'free-fire-520-diamonds',
          duration: '520_diamonds',
          price: 20.0,
          features: {
            ar: ['💎 520 جوهرة أصلية + 52 جوهرة مكافأة مجانية', '⚡ شحن مباشر وآمن عبر معرف اللاعب (ID)', '🎁 مناسب للعروض الموسمية وصناديق الأسلحة'],
            fr: ['💎 520 Diamants officiels + 52 Diamants bonus', '⚡ Recharge directe et sécurisée par ID Joueur', '🎁 Parfait pour les packs saisonniers et skins d’armes'],
            en: ['💎 520 Official Diamonds + 52 Bonus Diamonds', '⚡ Safe direct recharge via Player ID', '🎁 Great for seasonal bundles and weapon crates'],
          },
          restrictions: {
            ar: ['يرجى التأكد من صحة معرف اللاعب (Player ID) قبل تأكيد الطلب'],
            fr: ['Vérifiez attentivement votre Player ID avant de valider la commande'],
            en: ['Please double-check your Player ID before confirming the order'],
          },
        },
        {
          slug: 'free-fire-1060-diamonds',
          duration: '1060_diamonds',
          price: 39.0,
          features: {
            ar: ['💎 1060 جوهرة أصلية + 106 جوهرة مكافأة مجانية', '🏆 الباقة الأكثر طلباً للاعبين المحترفين في تونس', '⚡ تنفيذ أولوية عبر الدعم المباشر'],
            fr: ['💎 1060 Diamants officiels + 106 Diamants bonus', '🏆 Le pack préféré des joueurs réguliers en Tunisie', '⚡ Traitement prioritaire par notre équipe'],
            en: ['💎 1060 Official Diamonds + 106 Bonus Diamonds', '🏆 Most popular bundle for competitive players in Tunisia', '⚡ Priority fulfillment by our local team'],
          },
          restrictions: {
            ar: ['يرجى التأكد من صحة معرف اللاعب (Player ID) قبل تأكيد الطلب'],
            fr: ['Vérifiez attentivement votre Player ID avant de valider la commande'],
            en: ['Please double-check your Player ID before confirming the order'],
          },
        },
      ],
    },
    {
      slug: 'mobile-legends-diamonds',
      provider: 'Moonton',
      deliveryMethod: 'DIRECT_PLAYER_ID',
      requiresPlayerId: true,
      playerIdLabel: {
        ar: 'معرف اللاعب + رقم الزون (User ID & Zone ID)',
        fr: 'User ID + Zone ID (ex: 12345678 (1234))',
        en: 'User ID + Zone ID (e.g. 12345678 (1234))',
      },
      playerIdPlaceholder: '123456789 (2541)',
      sortOrder: 21,
      iconUrl: '/images/games/mlbb.svg',
      translations: {
        ar: {
          name: 'جواهر موبايل ليجند (Mobile Legends Diamonds)',
          tagline: 'شحن مباشر لجواهر MLBB وعضوية Starlight عبر User ID و Zone ID',
          description:
            'اشحن جواهر Mobile Legends: Bang Bang فوراً في تونس لشراء الأبطال، سكنات الـ Epic والـ Collector وتفعيل Starlight Member بكل أمان عبر رقم الحساب والـ Zone ID.',
        },
        fr: {
          name: 'Mobile Legends (MLBB) — Diamants',
          tagline: 'Recharge directe Diamants MLBB & Starlight via User ID et Zone ID',
          description:
            'Obtenez vos Diamants Mobile Legends: Bang Bang instantanément en Tunisie pour débloquer vos héros, skins Epic/Collector et le pass Starlight en toute sécurité.',
        },
        en: {
          name: 'Mobile Legends (MLBB) Diamonds',
          tagline: 'Direct MLBB Diamonds & Starlight top-up via User ID and Zone ID',
          description:
            'Top up Mobile Legends: Bang Bang Diamonds quickly in Tunisia to unlock heroes, Epic/Collector skins, and Starlight Membership safely using your User ID & Zone ID.',
        },
      },
      variants: [
        {
          slug: 'mlbb-86-diamonds',
          duration: '86_mlbb',
          price: 6.5,
          features: {
            ar: ['💎 86 جوهرة MLBB رسمية', '⚡ شحن مباشر عبر User ID + Zone ID', '🔒 أمان تام بدون بيانات تسجيل الدخول'],
            fr: ['💎 86 Diamants MLBB officiels', '⚡ Recharge directe via User ID + Zone ID', '🔒 Sans mot de passe requis'],
            en: ['💎 86 Official MLBB Diamonds', '⚡ Direct top-up via User ID + Zone ID', '🔒 No login password required'],
          },
          restrictions: {
            ar: ['يرجى كتابة User ID متبوعاً بـ Zone ID بين قوسين'],
            fr: ['Veuillez saisir votre User ID suivi du Zone ID'],
            en: ['Please enter both your User ID and Zone ID'],
          },
        },
        {
          slug: 'mlbb-257-diamonds',
          duration: '257_mlbb',
          price: 18.5,
          features: {
            ar: ['💎 257 جوهرة MLBB شاملة المكافأة', '🌟 مثالية لبطاقة Starlight الشهرية', '⚡ تسليم سريع بالدينار التونسي'],
            fr: ['💎 257 Diamants MLBB bonus inclus', '🌟 Idéal pour le pass Starlight mensuel', '⚡ Livraison express en TND'],
            en: ['💎 257 MLBB Diamonds including bonus', '🌟 Ideal for monthly Starlight Pass', '⚡ Express delivery in TND'],
          },
          restrictions: {
            ar: ['يرجى كتابة User ID متبوعاً بـ Zone ID بين قوسين'],
            fr: ['Veuillez saisir votre User ID suivi du Zone ID'],
            en: ['Please enter both your User ID and Zone ID'],
          },
        },
        {
          slug: 'mlbb-706-diamonds',
          duration: '706_mlbb',
          price: 48.0,
          features: {
            ar: ['💎 706 جوهرة MLBB شاملة المكافأة', '🔥 رائعة لسكنات Epic وفعاليات السحب', '🛡️ ضمان كامل من فريق Tooly.tn'],
            fr: ['💎 706 Diamants MLBB bonus inclus', '🔥 Parfait pour les skins Epic et événements', '🛡️ Garantie complète Tooly.tn'],
            en: ['💎 706 MLBB Diamonds including bonus', '🔥 Perfect for Epic skins and draw events', '🛡️ Full Tooly.tn guarantee'],
          },
          restrictions: {
            ar: ['يرجى كتابة User ID متبوعاً بـ Zone ID بين قوسين'],
            fr: ['Veuillez saisir votre User ID suivi du Zone ID'],
            en: ['Please enter both your User ID and Zone ID'],
          },
        },
      ],
    },
    {
      slug: 'pubg-mobile-uc',
      provider: 'Tencent / Krafton',
      deliveryMethod: 'DIRECT_PLAYER_ID',
      requiresPlayerId: true,
      playerIdLabel: {
        ar: 'معرف لاعب ببجي موبايل (PUBG Character ID)',
        fr: 'ID Personnage PUBG Mobile (Character ID)',
        en: 'PUBG Mobile Character ID',
      },
      playerIdPlaceholder: '51234567890',
      sortOrder: 22,
      iconUrl: '/images/games/pubg.svg',
      translations: {
        ar: {
          name: 'شحن شدات ببجي موبايل (PUBG Mobile UC)',
          tagline: 'شدات ببجي العالمية رسمية ومضمونة لتفعيل الرويال باس عبر الـ ID',
          description:
            'اشحن شدات PUBG Mobile (Unknown Cash - UC) لحسابك العالمي مباشرة عبر رقم اللاعب (Character ID) لتفعيل Royale Pass وفتح الصناديق المميزة بالدينار التونسي.',
        },
        fr: {
          name: 'PUBG Mobile — Recharge UC',
          tagline: 'UC PUBG Mobile Global officiels via Character ID pour le Royale Pass',
          description:
            'Rechargez vos Unknown Cash (UC) sur PUBG Mobile Global directement avec votre Character ID pour activer le Royale Pass et débloquer des équipements mythiques en TND.',
        },
        en: {
          name: 'PUBG Mobile UC Top-Up',
          tagline: 'Official Global PUBG Mobile UC via Character ID for Royale Pass',
          description:
            'Top up PUBG Mobile Unknown Cash (UC) directly to your Global account via Character ID to unlock Royale Pass and mythic crates in Tunisian Dinars.',
        },
      },
      variants: [
        {
          slug: 'pubg-60-uc',
          duration: '60_uc',
          price: 4.0,
          features: {
            ar: ['🪙 60 شدة PUBG UC رسمية (نسخة عالمية)', '⚡ شحن مباشر عبر Character ID', '🔒 بدون كلمة مرور'],
            fr: ['🪙 60 PUBG UC officiels (Version Globale)', '⚡ Crédit direct par Character ID', '🔒 Sans mot de passe'],
            en: ['🪙 60 Official PUBG UC (Global Version)', '⚡ Direct credit via Character ID', '🔒 Password-free top-up'],
          },
          restrictions: {
            ar: ['يدعم الحسابات العالمية (Global)؛ لا يدعم النسخة الكورية/الصينية'],
            fr: ['Compatible comptes Global uniquement (hors versions KR/JP/CN)'],
            en: ['Supports Global accounts only (excludes KR/JP/CN versions)'],
          },
        },
        {
          slug: 'pubg-325-uc',
          duration: '325_uc',
          price: 18.0,
          features: {
            ar: ['🪙 300 + 25 شدة PUBG UC', '🎖️ مثالية لتفعيل Elite Pass الأساسي', '⚡ شحن سريع ومضمون'],
            fr: ['🪙 300 + 25 PUBG UC', '🎖️ Idéal pour activer l’Elite Royale Pass', '⚡ Livraison rapide garantie'],
            en: ['🪙 300 + 25 PUBG UC', '🎖️ Ideal for Elite Royale Pass activation', '⚡ Fast guaranteed delivery'],
          },
          restrictions: {
            ar: ['يدعم الحسابات العالمية (Global) فقط'],
            fr: ['Compatible comptes Global uniquement'],
            en: ['Supports Global accounts only'],
          },
        },
        {
          slug: 'pubg-660-uc',
          duration: '660_uc',
          price: 35.0,
          features: {
            ar: ['🪙 600 + 60 شدة PUBG UC', '🏆 كافية للرويال باس الكامل للموسم', '🇹🇳 دفع محلي بالدينار التونسي'],
            fr: ['🪙 600 + 60 PUBG UC', '🏆 Parfait pour le Royale Pass saisonnier complet', '🇹🇳 Paiement local en TND'],
            en: ['🪙 600 + 60 PUBG UC', '🏆 Perfect for full seasonal Royale Pass', '🇹🇳 Local payment in TND'],
          },
          restrictions: {
            ar: ['يدعم الحسابات العالمية (Global) فقط'],
            fr: ['Compatible comptes Global uniquement'],
            en: ['Supports Global accounts only'],
          },
        },
        {
          slug: 'pubg-1800-uc',
          duration: '1800_uc',
          price: 89.0,
          features: {
            ar: ['🪙 1500 + 300 شدة PUBG UC إضافية', '🔥 باقة النخبة لتطوير الأسلحة وسكنات X-Suit', '🛡️ تنفيذ فوري مع وصل موثق'],
            fr: ['🪙 1500 + 300 PUBG UC bonus', '🔥 Pack Élite pour armes évolutives et X-Suit', '🛡️ Traitement express avec reçu'],
            en: ['🪙 1500 + 300 Bonus PUBG UC', '🔥 Elite pack for upgradable weapons & X-Suit', '🛡️ Express fulfillment with receipt'],
          },
          restrictions: {
            ar: ['يدعم الحسابات العالمية (Global) فقط'],
            fr: ['Compatible comptes Global uniquement'],
            en: ['Supports Global accounts only'],
          },
        },
      ],
    },
    {
      slug: 'valorant-points-vp',
      provider: 'Riot Games',
      deliveryMethod: 'VOUCHER_CODE',
      requiresPlayerId: true,
      playerIdLabel: {
        ar: 'معرف Riot ID مع التاغ (مثال: Player#EUW)',
        fr: 'Riot ID complet avec Tag (ex: Player#EUW)',
        en: 'Full Riot ID with Tag (e.g. Player#EUW)',
      },
      playerIdPlaceholder: 'TunisianAce#EUW',
      sortOrder: 23,
      iconUrl: '/images/games/valorant.svg',
      translations: {
        ar: {
          name: 'نقاط فالورانت (Valorant Points VP)',
          tagline: 'بطاقات وشحن نقاط Valorant لحسابات أوروبا والشرق الأوسط (EU / MENA)',
          description:
            'اشحن نقاط Valorant Points (VP) لشراء الـ Battlepass وحزم الأسلحة الحصرية في متجر Riot Games. متوافق تماماً مع حسابات السيرفر الأوروبي وتونس (EU / MENA) بتسليم كود رسمي أو شحن مباشر.',
        },
        fr: {
          name: 'Valorant Points (VP) — Riot Games',
          tagline: 'Codes officiels & recharge VP pour comptes Europe / Tunisie (EU & MENA)',
          description:
            'Obtenez vos Valorant Points (VP) pour débloquer le Battlepass et les bundles de skins exclusifs Riot Games. 100% compatible avec les comptes région Europe / Tunisie (EU/MENA).',
        },
        en: {
          name: 'Valorant Points (VP) Top-Up',
          tagline: 'Official VP codes & recharge for Europe / Tunisia (EU & MENA) accounts',
          description:
            'Get Valorant Points (VP) to unlock the Battlepass and exclusive weapon skin bundles on Riot Games. Fully compatible with Europe / Tunisia (EU & MENA) region accounts.',
        },
      },
      variants: [
        {
          slug: 'valorant-475-vp',
          duration: '475_vp',
          price: 19.0,
          features: {
            ar: ['🎯 475 نقطة Valorant Points رسمية', '🌍 متوافقة مع ريجون أوروبا وتونس (EU/MENA)', '⚡ تسليم كود تفعيل رسمي مضمون'],
            fr: ['🎯 475 Valorant Points officiels', '🌍 Compatible région Europe & Tunisie (EU/MENA)', '⚡ Code Riot officiel garanti'],
            en: ['🎯 475 Official Valorant Points', '🌍 Compatible with Europe & Tunisia (EU/MENA)', '⚡ Guaranteed official Riot voucher'],
          },
          restrictions: {
            ar: ['مخصص لحسابات Riot ريجون أوروبا / الشرق الأوسط وشمال أفريقيا (EU/MENA)'],
            fr: ['Valable uniquement sur les comptes Riot région EU / MENA'],
            en: ['Valid for EU / MENA region Riot Games accounts only'],
          },
        },
        {
          slug: 'valorant-1000-vp',
          duration: '1000_vp',
          price: 36.0,
          features: {
            ar: ['🎯 1000 نقطة Valorant Points رسمية', '🔥 مثالية لشراء Battlepass الموسم الكامل', '⚡ تسليم سريع ودعم فني تونسي'],
            fr: ['🎯 1000 Valorant Points officiels', '🔥 Exactement ce qu’il faut pour le Battlepass', '⚡ Livraison rapide & support local'],
            en: ['🎯 1000 Official Valorant Points', '🔥 Perfect amount to unlock the full Battlepass', '⚡ Fast delivery & local support'],
          },
          restrictions: {
            ar: ['مخصص لحسابات Riot ريجون أوروبا / الشرق الأوسط وشمال أفريقيا (EU/MENA)'],
            fr: ['Valable uniquement sur les comptes Riot région EU / MENA'],
            en: ['Valid for EU / MENA region Riot Games accounts only'],
          },
        },
        {
          slug: 'valorant-2050-vp',
          duration: '2050_vp',
          price: 72.0,
          features: {
            ar: ['🎯 2050 نقطة Valorant Points رسمية', '💎 رائعة لسكنات الأسلحة الـ Premium (Vandal / Phantom)', '🛡️ كود رسمي 100% مضمون'],
            fr: ['🎯 2050 Valorant Points officiels', '💎 Idéal pour les skins Premium Vandal / Phantom', '🛡️ Code officiel 100% garanti'],
            en: ['🎯 2050 Official Valorant Points', '💎 Ideal for Premium Vandal / Phantom skins', '🛡️ 100% guaranteed official code'],
          },
          restrictions: {
            ar: ['مخصص لحسابات Riot ريجون أوروبا / الشرق الأوسط وشمال أفريقيا (EU/MENA)'],
            fr: ['Valable uniquement sur les comptes Riot région EU / MENA'],
            en: ['Valid for EU / MENA region Riot Games accounts only'],
          },
        },
      ],
    },
    {
      slug: 'efootball-coins',
      provider: 'Konami',
      deliveryMethod: 'MANUAL_SUPPORT',
      requiresPlayerId: true,
      playerIdLabel: {
        ar: 'منصة اللعب ومعرف الحساب (Mobile Konami ID / PSN / Steam)',
        fr: 'Plateforme & ID Compte (Mobile / PlayStation / Steam)',
        en: 'Platform & Account ID (Mobile / PlayStation / Steam)',
      },
      playerIdPlaceholder: 'Mobile — Konami ID / User ID',
      sortOrder: 24,
      iconUrl: '/images/games/efootball.svg',
      translations: {
        ar: {
          name: 'شحن كوينز إي فوتبول (eFootball Coins)',
          tagline: 'كوينز eFootball الرسمية لفتح بكجات الأساطير والـ Epic بالدينار التونسي',
          description:
            'اشحن عملات eFootball Coins الرسمية من Konami لتعزيز فريقك Dream Team والتعاقد مع نجوم الـ Epic و Show Time والمدربين على الموبايل أو الكونسول.',
        },
        fr: {
          name: 'eFootball — Recharge Pièces (Coins)',
          tagline: 'Pièces officielles Konami eFootball pour packs Epic & Dream Team en TND',
          description:
            'Rechargez vos pièces eFootball (Konami) pour renforcer votre Dream Team et recruter des joueurs Epic, Big Time et Show Time sur Mobile, PlayStation ou PC.',
        },
        en: {
          name: 'eFootball Coins Top-Up',
          tagline: 'Official Konami eFootball Coins for Epic packs & Dream Team in TND',
          description:
            'Top up official Konami eFootball Coins to power up your Dream Team and sign Epic, Big Time, and Show Time legends on Mobile, PlayStation, or PC.',
        },
      },
      variants: [
        {
          slug: 'efootball-550-coins',
          duration: '550_coins',
          price: 19.5,
          features: {
            ar: ['⚽ 550 كوينز eFootball رسمية', '🌟 مناسبة لفتح بكجات نجوم الأسبوع (POTW)', '🇹🇳 مرافقة كاملة من فريق الدعم بالتونسي'],
            fr: ['⚽ 550 Pièces eFootball officielles', '🌟 Idéal pour les packs Joueurs de la Semaine (POTW)', '🇹🇳 Accompagnement support en Tunisie'],
            en: ['⚽ 550 Official eFootball Coins', '🌟 Great for Players of the Week (POTW) packs', '🇹🇳 Guided fulfillment by Tunisian support'],
          },
          restrictions: {
            ar: ['حدد منصة اللعب (Android / iOS / PlayStation) عند الطلب'],
            fr: ['Précisez votre plateforme (Android / iOS / PlayStation) lors de la commande'],
            en: ['Specify your platform (Android / iOS / PlayStation) at checkout'],
          },
        },
        {
          slug: 'efootball-1040-coins',
          duration: '1040_coins',
          price: 36.0,
          features: {
            ar: ['⚽ 1040 كوينز eFootball رسمية', '🔥 رائعة لبكجات الأندية والمدربين وحزم الـ Match Pass', '🛡️ شحن رسمي آمن 100% ضد الحظر'],
            fr: ['⚽ 1040 Pièces eFootball officielles', '🔥 Parfait pour le Match Pass et packs Clubs', '🛡️ Recharge 100% officielle sans risque'],
            en: ['⚽ 1040 Official eFootball Coins', '🔥 Perfect for Match Pass and Club packs', '🛡️ 100% safe official recharge'],
          },
          restrictions: {
            ar: ['حدد منصة اللعب (Android / iOS / PlayStation) عند الطلب'],
            fr: ['Précisez votre plateforme (Android / iOS / PlayStation) lors de la commande'],
            en: ['Specify your platform (Android / iOS / PlayStation) at checkout'],
          },
        },
        {
          slug: 'efootball-2130-coins',
          duration: '2130_coins',
          price: 71.0,
          features: {
            ar: ['⚽ 2130 كوينز eFootball رسمية', '🏆 الباقة المفضلة لسحبات الأساطير (Epic & Booster)', '⚡ أولوية التنفيذ عبر واتساب'],
            fr: ['⚽ 2130 Pièces eFootball officielles', '🏆 Le choix idéal pour les tirages Epic & Booster', '⚡ Traitement prioritaire WhatsApp'],
            en: ['⚽ 2130 Official eFootball Coins', '🏆 Best choice for 150-box Epic & Booster spins', '⚡ Priority WhatsApp coordination'],
          },
          restrictions: {
            ar: ['حدد منصة اللعب (Android / iOS / PlayStation) عند الطلب'],
            fr: ['Précisez votre plateforme (Android / iOS / PlayStation) lors de la commande'],
            en: ['Specify your platform (Android / iOS / PlayStation) at checkout'],
          },
        },
      ],
    },
    {
      slug: 'roblox-robux',
      provider: 'Roblox Corp',
      deliveryMethod: 'VOUCHER_CODE',
      requiresPlayerId: false,
      playerIdLabel: {
        ar: 'اسم مستخدم Roblox (اختياري)',
        fr: 'Nom d’utilisateur Roblox (optionnel)',
        en: 'Roblox Username (optional)',
      },
      playerIdPlaceholder: 'RobloxPlayerTN',
      sortOrder: 25,
      iconUrl: '/images/games/roblox.svg',
      translations: {
        ar: {
          name: 'شحن روبوكس روبلوكس (Roblox Robux)',
          tagline: 'بطاقات كود رسمي لشحن Robux فوري لجميع الحسابات بالدينار التونسي',
          description:
            'احصل على كود بطاقة Roblox Gift Card الرسمي لشحن رصيد Robux وتخصيص الأفاتار وشراء الـ Game Passes داخل أشهر ألعاب روبلوكس بأمان تام.',
        },
        fr: {
          name: 'Roblox — Recharge Robux (Carte Officielle)',
          tagline: 'Codes cadeaux officiels Roblox pour créditer vos Robux instantanément',
          description:
            'Recevez un code officiel Roblox Gift Card pour recharger vos Robux, personnaliser votre avatar et débloquer des Game Passes sur tous les appareils.',
        },
        en: {
          name: 'Roblox Robux Official Gift Code',
          tagline: 'Official Roblox voucher codes to redeem Robux instantly in TND',
          description:
            'Receive an official Roblox Gift Card code to redeem Robux, customize your avatar, and purchase Game Passes safely across all platforms.',
        },
      },
      variants: [
        {
          slug: 'roblox-800-robux',
          duration: '800_robux',
          price: 36.0,
          features: {
            ar: ['🟩 كود شحن 800 Robux رسمي عالمي', '🎁 يُفعّل مباشرة على موقع roblox.com/redeem', '🔒 آمن تماماً ولا يحتاج كلمة مرور حسابك'],
            fr: ['🟩 Code officiel 800 Robux Global', '🎁 Activation directe sur roblox.com/redeem', '🔒 100% sécurisé sans mot de passe'],
            en: ['🟩 Official 800 Robux Global Code', '🎁 Redeem directly at roblox.com/redeem', '🔒 100% safe without account password'],
          },
          restrictions: {
            ar: ['الكود يُستخدم مرة واحدة على أي حساب Roblox'],
            fr: ['Code à usage unique valable sur tout compte Roblox'],
            en: ['Single-use code valid on any Roblox account'],
          },
        },
        {
          slug: 'roblox-1700-robux',
          duration: '1700_robux',
          price: 72.0,
          features: {
            ar: ['🟩 كود شحن 1700 Robux رسمي عالمي', '🔥 يشمل عنصر أفاتار حصري مجاني مع البطاقة', '⚡ تسليم سريع بالدينار التونسي'],
            fr: ['🟩 Code officiel 1700 Robux Global', '🔥 Inclut un objet virtuel exclusif gratuit', '⚡ Livraison rapide en Dinars Tunisiens'],
            en: ['🟩 Official 1700 Robux Global Code', '🔥 Includes a free exclusive virtual item', '⚡ Fast delivery in Tunisian Dinars'],
          },
          restrictions: {
            ar: ['الكود يُستخدم مرة واحدة على أي حساب Roblox'],
            fr: ['Code à usage unique valable sur tout compte Roblox'],
            en: ['Single-use code valid on any Roblox account'],
          },
        },
      ],
    },
  ];

  for (const game of games) {
    const product = await prisma.product.upsert({
      where: { slug: game.slug },
      update: {
        categoryId: gamingCategory.id,
        productType: ProductType.GAME_TOPUP,
        provider: game.provider,
        deliveryMethod: game.deliveryMethod,
        requiresPlayerId: game.requiresPlayerId,
        playerIdLabel: game.playerIdLabel,
        playerIdPlaceholder: game.playerIdPlaceholder,
        isPublished: true,
        isDemo: false,
        sortOrder: game.sortOrder,
        iconUrl: game.iconUrl,
      },
      create: {
        slug: game.slug,
        categoryId: gamingCategory.id,
        productType: ProductType.GAME_TOPUP,
        provider: game.provider,
        deliveryMethod: game.deliveryMethod,
        requiresPlayerId: game.requiresPlayerId,
        playerIdLabel: game.playerIdLabel,
        playerIdPlaceholder: game.playerIdPlaceholder,
        isPublished: true,
        isDemo: false,
        sortOrder: game.sortOrder,
        iconUrl: game.iconUrl,
      },
    });

    for (const locale of ['ar', 'fr', 'en'] as const) {
      const t = game.translations[locale];
      await prisma.localizedContent.upsert({
        where: {
          entityType_entityId_locale: {
            entityType: 'product',
            entityId: product.id,
            locale,
          },
        },
        update: {
          name: t.name,
          tagline: t.tagline,
          description: t.description,
        },
        create: {
          entityType: 'product',
          entityId: product.id,
          locale,
          name: t.name,
          tagline: t.tagline,
          description: t.description,
        },
      });
    }

    for (const v of game.variants) {
      await prisma.planVariant.upsert({
        where: { slug: v.slug },
        update: {
          productId: product.id,
          duration: v.duration,
          price: v.price,
          currency: 'TND',
          isAvailable: true,
          isDemo: false,
          features: v.features,
          restrictions: v.restrictions,
        },
        create: {
          productId: product.id,
          slug: v.slug,
          duration: v.duration,
          price: v.price,
          currency: 'TND',
          isAvailable: true,
          isDemo: false,
          features: v.features,
          restrictions: v.restrictions,
        },
      });
    }
  }

  console.log(`✅ Game Top-Up catalog seeded (${games.length} games in AR/FR/EN)!`);
}

seedGameTopups()
  .catch((err) => {
    console.error('❌ Failed seeding game top-ups:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
