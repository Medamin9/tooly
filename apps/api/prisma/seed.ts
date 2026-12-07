import { PrismaClient, DeliveryMethod, Role, CatalogOptionKind, ProductType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Tooly.tn database with complete multilingual catalog data...');

  // 1. Clean existing catalog data safely (preserve users and admin credentials)
  await prisma.localizedContent.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.fulfillment.deleteMany();
  await prisma.order.deleteMany();
  await prisma.planVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.catalogOption.deleteMany();

  // 2. Seed Catalog Options (Durations and Delivery Methods for Admin and Frontend)
  const durationOptions = [
    { code: '1_day', labelAr: 'يوم واحد (24 ساعة)', labelFr: '1 Jour (24h)', labelEn: '1 Day (24h)', sortOrder: 1 },
    { code: '3_days', labelAr: '3 أيام', labelFr: '3 Jours', labelEn: '3 Days', sortOrder: 2 },
    { code: '1_month', labelAr: 'شهر واحد (30 يوماً)', labelFr: '1 Mois (30 jours)', labelEn: '1 Month (30 days)', sortOrder: 3 },
    { code: '3_months', labelAr: '3 أشهر (فصلي)', labelFr: '3 Mois (Trimestriel)', labelEn: '3 Months (Quarterly)', sortOrder: 4 },
    { code: '6_months', labelAr: '6 أشهر (نصف سنوي)', labelFr: '6 Mois (Semestriel)', labelEn: '6 Months (Semi-annual)', sortOrder: 5 },
    { code: '1_year', labelAr: 'سنة واحدة (12 شهراً)', labelFr: '1 An (12 mois)', labelEn: '1 Year (12 months)', sortOrder: 6 },
    { code: '2_years', labelAr: 'سنتان (24 شهراً)', labelFr: '2 Ans (24 mois)', labelEn: '2 Years (24 months)', sortOrder: 7 },
    { code: '3_years', labelAr: '3 سنوات (36 شهراً)', labelFr: '3 Ans (36 mois)', labelEn: '3 Years (36 months)', sortOrder: 8 },
    // Game Top-Up & Diamond Denominations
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

  for (const opt of durationOptions) {
    await prisma.catalogOption.create({
      data: {
        kind: CatalogOptionKind.DURATION,
        code: opt.code,
        labelAr: opt.labelAr,
        labelFr: opt.labelFr,
        labelEn: opt.labelEn,
        sortOrder: opt.sortOrder,
      },
    });
  }

  const deliveryOptions = [
    { code: 'TEAM_INVITE', labelAr: 'دعوة فريق / رابط تفعيل رسمي', labelFr: 'Invitation d’équipe / Lien d’activation', labelEn: 'Team Invite / Activation Link', sortOrder: 1 },
    { code: 'CREDENTIALS_PROVISION', labelAr: 'بيانات حساب خاص ومحمي (Email + Password + 2FA)', labelFr: 'Identifiants privés (Email + Mot de passe + 2FA)', labelEn: 'Private Credentials (Email + Password + 2FA)', sortOrder: 2 },
    { code: 'OFFLINE_TRANSFER', labelAr: 'مفتاح API / تسليم مباشر ومتابعة', labelFr: 'Clé API / Transfert et suivi direct', labelEn: 'API Key / Direct Transfer & Follow-up', sortOrder: 3 },
    { code: 'VOUCHER_CODE', labelAr: 'كوبون تفعيل / قسيمة رسمية', labelFr: 'Code d’activation / Coupon officiel', labelEn: 'Activation Code / Official Voucher', sortOrder: 4 },
    { code: 'MANUAL_SUPPORT', labelAr: 'تفعيل ومرافقة يدوية عبر الدعم', labelFr: 'Activation manuelle via support', labelEn: 'Manual Support Activation', sortOrder: 5 },
    { code: 'DIRECT_PLAYER_ID', labelAr: 'شحن مباشر وفوري عبر معرف اللاعب (Player ID)', labelFr: 'Recharge directe instantanée via ID Joueur', labelEn: 'Instant Direct Top-Up via Player ID', sortOrder: 6 },
  ];

  for (const opt of deliveryOptions) {
    await prisma.catalogOption.create({
      data: {
        kind: CatalogOptionKind.DELIVERY_METHOD,
        code: opt.code,
        labelAr: opt.labelAr,
        labelFr: opt.labelFr,
        labelEn: opt.labelEn,
        sortOrder: opt.sortOrder,
      },
    });
  }

  // 3. Seed Categories
  const categoriesData = [
    { slug: 'ai', sortOrder: 1, imageUrl: '/images/categories/ia.jpg' },
    { slug: 'design', sortOrder: 2, imageUrl: '/images/categories/design.jpg' },
    { slug: 'video', sortOrder: 3, imageUrl: '/images/categories/video.jpg' },
    { slug: 'developer', sortOrder: 4, imageUrl: '/images/categories/devtools.jpg' },
    { slug: 'productivity', sortOrder: 5, imageUrl: '/images/categories/productivity.jpg' },
    { slug: 'entertainment', sortOrder: 6, imageUrl: '/images/categories/productivity.jpg' },
    { slug: 'gaming', sortOrder: 7, imageUrl: '/images/categories/video.jpg' },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categoriesData) {
    const created = await prisma.category.create({
      data: cat,
    });
    categoryMap.set(cat.slug, created.id);
  }

  // 4. Seed Category Localized Content (3 Languages: AR, FR, EN)
  const categoryTranslations: Record<string, { ar: string; fr: string; en: string }> = {
    ai: {
      ar: 'الذكاء الاصطناعي',
      fr: 'Intelligence Artificielle',
      en: 'Artificial Intelligence',
    },
    design: {
      ar: 'التصميم والجرافيك',
      fr: 'Design & Graphisme',
      en: 'Design & Graphics',
    },
    video: {
      ar: 'المونتاج وصناعة الفيديو',
      fr: 'Montage Vidéo',
      en: 'Video Editing',
    },
    developer: {
      ar: 'أدوات المطورين والبرمجة',
      fr: 'Outils Développeurs & Code',
      en: 'Developer Tools & Code',
    },
    productivity: {
      ar: 'الإنتاجية والعمل الجماعي',
      fr: 'Productivité & Organisation',
      en: 'Productivity & Collaboration',
    },
    entertainment: {
      ar: 'الموسيقى والترفيه',
      fr: 'Musique & Divertissement',
      en: 'Music & Entertainment',
    },
    gaming: {
      ar: 'شحن الألعاب والجواهر',
      fr: 'Recharge Jeux & Diamants',
      en: 'Game Top-Up & Diamonds',
    },
  };

  for (const [slug, trans] of Object.entries(categoryTranslations)) {
    const catId = categoryMap.get(slug);
    if (!catId) continue;
    for (const locale of ['ar', 'fr', 'en'] as const) {
      await prisma.localizedContent.create({
        data: {
          entityType: 'category',
          entityId: catId,
          locale,
          name: trans[locale],
        },
      });
    }
  }

  // 5. Products & Variants Catalog Data (with 3-Language metadata)
  const productsSeed = [
    // 1) Gemini Plus (Family)
    {
      slug: 'gemini-plus-family',
      categorySlug: 'ai',
      provider: 'Google',
      deliveryMethod: 'TEAM_INVITE',
      isPublished: true,
      isDemo: false,
      sortOrder: 1,
      translations: {
        ar: {
          name: 'Gemini Plus (Family)',
          tagline: 'اشتراك Google One مع Gemini بموديلات الذكاء الاصطناعي المتطورة',
          description:
            'استعمال نماذج Gemini المتقدمة من Google مع ميزات توليد الصور والفيديوهات، تلخيص المستندات، مساعدة برمجية متطورة، ومساحة تخزين سحابية إضافية عبر Google One. تسليم فوري عبر رابط تفعيل مضمون الصلاحية لمدة 12 ساعة.',
        },
        fr: {
          name: 'Gemini Plus (Family)',
          tagline: 'Abonnement Google One avec modèles IA avancés Gemini',
          description:
            'Accédez aux modèles d’intelligence artificielle de pointe de Google : génération et retouche d’images et vidéos IA, analyse de documents et PDF, assistance au code et stockage cloud Google One supplémentaire. Activation immédiate via lien d’invitation sécurisé garanti 12 heures.',
        },
        en: {
          name: 'Gemini Plus (Family)',
          tagline: 'Google One subscription powered by advanced Gemini AI models',
          description:
            'Leverage Google’s cutting-edge Gemini AI models with AI image and video creation, deep document summarization, coding assistance, and extra Google One cloud storage. Instant delivery via activation link with a 12-hour validity guarantee.',
        },
      },
      variants: [
        {
          slug: 'gemini-plus-family-6m',
          duration: '6_months',
          price: 30.0,
          features: [
            'استعمال Gemini بموديلات ذكاء اصطناعي متطوّرة',
            '🖼️ إنشاء وتعديل الصور بالذكاء الاصطناعي',
            '🎬 إنشاء فيديوهات بالذكاء الاصطناعي عبر أدوات Google المدعومة',
            '📚 تلخيص وتحليل ملفات PDF والوثائق',
            '✍️ كتابة النصوص والإيميلات والمحتوى بطريقة احترافية',
            '💻 المساعدة في البرمجة وإنشاء المواقع',
            '🔍 البحث والتحليل بقدرات متقدّمة',
            '☁️ مساحة تخزين سحابية إضافية عبر Google One',
            '🔗 طريقة التسليم: عبر رابط تفعيل (Lien d’activation)',
            '🛡️ ضمان صلاحية الرابط لمدة 12 ساعة',
          ],
          restrictions: ['يتطلب حساب Google شخصي متوافق مع مجموعات العائلة'],
        },
        {
          slug: 'gemini-plus-family-12m',
          duration: '1_year',
          price: 40.0,
          features: [
            'استعمال Gemini بموديلات ذكاء اصطناعي متطوّرة لمدة سنة كاملة (12 شهراً)',
            '🖼️ إنشاء وتعديل الصور بالذكاء الاصطناعي',
            '🎬 إنشاء فيديوهات بالذكاء الاصطناعي عبر أدوات Google المدعومة',
            '📚 تلخيص وتحليل ملفات PDF والوثائق',
            '✍️ كتابة النصوص والإيميلات والمحتوى بطريقة احترافية',
            '💻 المساعدة في البرمجة وإنشاء المواقع',
            '🔍 البحث والتحليل بقدرات متقدّمة',
            '☁️ مساحة تخزين سحابية إضافية عبر Google One',
            '🔗 طريقة التسليم: عبر رابط تفعيل (Lien d’activation)',
            '🛡️ ضمان صلاحية الرابط لمدة 12 ساعة',
          ],
          restrictions: ['يتطلب حساب Google شخصي متوافق مع مجموعات العائلة'],
        },
      ],
    },

    // 2) Claude API (Family / Developer)
    {
      slug: 'claude-api',
      categorySlug: 'developer',
      provider: 'Anthropic',
      deliveryMethod: 'OFFLINE_TRANSFER',
      isPublished: true,
      isDemo: false,
      sortOrder: 2,
      translations: {
        ar: {
          name: 'Claude API',
          tagline: 'مفتاح API رسمي لنماذج Anthropic Claude للمطورين وأتمتة المهام',
          description:
            'وصول مباشر للـ API الخاص بنماذج Claude المتطورة (Sonnet و Opus) لربطها بالتطبيقات والمواقع، إنشاء AI Agents، وأتمتة العمليات البرمجية مع لوحة تحكم Dashboard لمتابعة الاستهلاك.',
        },
        fr: {
          name: 'Claude API',
          tagline: 'Clé API officielle Anthropic Claude pour développeurs et automatisation IA',
          description:
            'Accès API direct aux modèles Claude avancés (Sonnet et Opus selon disponibilité) pour intégrer l’IA dans vos applications, automatiser vos workflows, concevoir des agents IA et suivre votre consommation via dashboard.',
        },
        en: {
          name: 'Claude API',
          tagline: 'Official Anthropic Claude API key for developers and AI automation',
          description:
            'Direct API access to advanced Claude models (Sonnet and Opus subject to availability) to power applications, build autonomous AI agents, automate workflows, and track consumption via dashboard.',
        },
      },
      variants: [
        {
          slug: 'claude-api-100usd-1m',
          duration: '1_month',
          price: 70.0,
          features: [
            '✅ رصيد 100$ API رسمي',
            '✅ الوصول إلى أحدث نماذج Claude المتطورة',
            '✅ Claude Sonnet & Opus حسب التوفّر',
            '✅ استعمال API في البرمجة والتطوير',
            '✅ ربط Claude بالتطبيقات والمواقع',
            '✅ إنشاء AI Agents وأتمتة المهام',
            '✅ مناسب للمطورين والـ AI Automation',
            '✅ متابعة استهلاك الرصيد عبر Dashboard',
            '🔑 طريقة التسليم: مفتاح API Key مباشر',
            '🛡️ ضمان كامل لمدة شهر (1 Month Warranty)',
          ],
          restrictions: ['يخضع لسياسات الاستهلاك ومعدل الطلبات المقررة من Anthropic'],
        },
        {
          slug: 'claude-api-100m-tokens-3d',
          duration: '3_days',
          price: 35.0,
          features: [
            '✅ حزمة 100 مليون توكن (100M Tokens)',
            '✅ مدة الصلاحية: 3 أيام كاملة',
            '✅ وصول لنماذج Claude Sonnet و Opus',
            '✅ مناسب للمشاريع المكثفة ومعالجة البيانات الضخمة',
            '🔑 طريقة التسليم: مفتاح API Key',
            '🛡️ ضمان الصلاحية طيلة 3 أيام',
          ],
          restrictions: ['صلاحية الاستخدام محددة بـ 72 ساعة من وقت التسليم'],
        },
        {
          slug: 'claude-api-10m-tokens-1d',
          duration: '1_day',
          price: 10.0,
          features: [
            '✅ حزمة 10 مليون توكن (10M Tokens)',
            '✅ مدة الصلاحية: يوم واحد (24 ساعة)',
            '✅ وصول لنماذج Claude المتطورة',
            '✅ مثالي للتجارب السريعة واختبار الأكواد',
            '🔑 طريقة التسليم: مفتاح API Key',
            '🛡️ ضمان الصلاحية طيلة 24 ساعة',
          ],
          restrictions: ['صلاحية الاستخدام محددة بـ 24 ساعة من وقت التسليم'],
        },
      ],
    },

    // 3) ChatGPT Plus
    {
      slug: 'chatgpt-plus',
      categorySlug: 'ai',
      provider: 'OpenAI',
      deliveryMethod: 'CREDENTIALS_PROVISION',
      isPublished: true,
      isDemo: false,
      sortOrder: 3,
      translations: {
        ar: {
          name: 'ChatGPT Plus',
          tagline: 'المساعد الذكي الأقوى عالمياً مع وصول حصري لأحدث نماذج OpenAI',
          description:
            'وصول متميز للجيل الجديد من نماذج الذكاء الاصطناعي GPT مع توليد الصور بدقة فائقة، تحليل البيانات والملفات، واستخدام Deep Research و Codex للبرمجة والمحادثات الصوتية المتقدمة.',
        },
        fr: {
          name: 'ChatGPT Plus',
          tagline: 'L’assistant IA le plus puissant avec accès exclusif aux derniers modèles OpenAI',
          description:
            'Accédez en priorité aux modèles GPT de nouvelle génération, génération d’images DALL-E, analyse de données Excel/PDF, Deep Research, mode vocal avancé et assistance au code avec Codex.',
        },
        en: {
          name: 'ChatGPT Plus',
          tagline: 'The world’s leading AI assistant with exclusive access to the latest OpenAI models',
          description:
            'Get priority access to next-gen GPT models with high-res image generation, advanced file and data analysis, Deep Research, natural voice mode, and code refactoring.',
        },
      },
      variants: [
        {
          slug: 'chatgpt-plus-1m',
          duration: '1_month',
          price: 50.0,
          features: [
            '🤖 الوصول إلى نماذج ذكاء اصطناعي متقدمة GPT',
            '🧠 تحليل المواضيع المعقدة والإجابة بدقة أكبر',
            '🎨 إنشاء صور بجودة فائقة وتعديل الصور',
            '📄 تحليل ملفات PDF وExcel وWord',
            '📊 تحليل البيانات وإنشاء الرسوم البيانية',
            '💻 استخدام Codex للمساعدة في البرمجة',
            '🔎 البحث العميق Deep Research',
            '🎙️ محادثات صوتية متقدمة (Advanced Voice)',
            '📁 إنشاء المشاريع وتنظيم الملفات والمحادثات',
            '⚡ حدود استخدام أعلى من النسخة المجانية',
            '🔐 نوع الحساب: Email + Password + 2FA',
            '🛡️ ضمان استمرارية كامل طيلة 30 يوماً',
          ],
          restrictions: ['حساب خاص للاستخدام الفردي'],
        },
      ],
    },

    // 4) ChatGPT Go
    {
      slug: 'chatgpt-go',
      categorySlug: 'ai',
      provider: 'OpenAI',
      deliveryMethod: 'CREDENTIALS_PROVISION',
      isPublished: true,
      isDemo: false,
      sortOrder: 4,
      translations: {
        ar: {
          name: 'ChatGPT Go',
          tagline: 'اشتراك اقتصادي موسّع لمدة 3 أشهر مع سعة رسائل وتوليد صور إضافية',
          description:
            'باقة موفرة توفر وصولاً موسّعاً لنماذج GPT مع عدد أكبر من الرسائل، رفع الملفات والتحليلات الحسابية وذاكرة سياق أكبر، مخصصة للمهام اليومية المستمرة.',
        },
        fr: {
          name: 'ChatGPT Go',
          tagline: 'Formule économique 3 mois avec quotas de messages et d’images élargis',
          description:
            'Un forfait étendu sur 3 mois offrant un accès élargi aux modèles GPT, davantage de messages et d’images, l’analyse de fichiers et une mémoire de contexte augmentée pour le travail quotidien.',
        },
        en: {
          name: 'ChatGPT Go',
          tagline: 'Budget-friendly 3-month plan with expanded messaging and image limits',
          description:
            'A 3-month cost-effective plan offering expanded access to GPT models, higher message and image quotas, document analysis, and extended context memory.',
        },
      },
      variants: [
        {
          slug: 'chatgpt-go-3m',
          duration: '3_months',
          price: 40.0,
          features: [
            'وصول موسّع إلى أحدث نماذج GPT',
            '💬 عدد أكبر من الرسائل مقارنة بالنسخة المجانية',
            '🎨 إنشاء صور بالذكاء الاصطناعي بعدد أكبر',
            '📎 رفع وتحليل ملفات PDF وWord وExcel',
            '📊 تحليل البيانات وإنجاز المهام الحسابية',
            '🧠 ذاكرة أكبر لتذكّر سياق محادثاتك',
            '🔎 استعمال أدوات البحث وتحليل المعلومات',
            '📁 تنظيم المحادثات والمشاريع',
            '⚡ حدود استخدام أعلى للمهام اليومية',
            '🔐 تسليم الحساب: Email + Password + 2FA',
            '🛡️ ضمان كامل طيلة فترة الـ 3 أشهر',
          ],
          restrictions: ['حساب خاص مسبق الإعداد والتهيئة'],
        },
      ],
    },

    // 5) Canva Pro
    {
      slug: 'canva-pro',
      categorySlug: 'design',
      provider: 'Canva',
      deliveryMethod: 'TEAM_INVITE',
      isPublished: true,
      isDemo: false,
      sortOrder: 5,
      translations: {
        ar: {
          name: 'Canva Pro',
          tagline: 'المنصة المتكاملة للتصميم الجرافيكي وصناعة المحتوى الرقمي',
          description:
            'الوصول غير المحدود إلى ملايين القوالب والصور والخطوط الاحترافية، إزالة خلفيات الصور والفيديوهات بضغطة واحدة، وأدوات الذكاء الاصطناعي Magic Studio مع التفعيل على حسابك الشخصي.',
        },
        fr: {
          name: 'Canva Pro',
          tagline: 'La suite de design graphique et création de contenu de référence',
          description:
            'Accès illimité à des millions de templates, photos et polices Pro, détourage d’arrière-plan en un clic, studio d’IA Magic Studio et activation directe sur votre compte e-mail personnel.',
        },
        en: {
          name: 'Canva Pro',
          tagline: 'All-in-one graphic design and digital content creation suite',
          description:
            'Unlimited access to millions of premium templates, photos, fonts, one-click background remover, and Magic Studio AI tools applied directly to your existing account.',
        },
      },
      variants: [
        {
          slug: 'canva-pro-1m',
          duration: '1_month',
          price: 5.0,
          features: [
            'ملايين الصور والفيديوهات والعناصر Premium',
            '✨ إزالة خلفية الصور والفيديوهات بضغطة واحدة',
            '🤖 أدوات الذكاء الاصطناعي Magic Studio',
            '📐 تغيير حجم التصاميم تلقائياً Magic Resize',
            '🔤 خطوط وألوان وقوالب حصرية',
            '🎬 تصميم ومونتاج فيديوهات Reels وTikTok',
            '🧰 Brand Kit لإنشاء هوية بصرية احترافية',
            '☁️ مساحة تخزين سحابية أكبر',
            '📱 تصاميم احترافية للإعلانات والسوشيال ميديا',
          ],
          restrictions: ['تفعيل مباشر على بريدك الإلكتروني في كانفا'],
        },
        {
          slug: 'canva-pro-2y',
          duration: '2_years',
          price: 25.0,
          features: [
            '🎨 الوصول إلى ملايين الصور والفيديوهات والعناصر Premium لمدة سنتين (24 شهراً)',
            '✨ إزالة خلفية الصور بضغطة واحدة',
            '🤖 أدوات الذكاء الاصطناعي Magic Studio',
            '📐 تغيير حجم التصميم تلقائياً Magic Resize',
            '🔤 استعمال خطوط وألوان احترافية',
            '🎬 مونتاج الفيديوهات وتصميم Reels وStories',
            '🧰 Brand Kit لتنظيم هوية علامتك التجارية',
            '☁️ مساحة تخزين سحابية كبيرة 1TB',
            '👥 مشاركة التصاميم والتعاون مع الفريق',
            '📱 قوالب احترافية للـ Instagram وFacebook وTikTok',
            '🛡️ ضمان استمرارية الخدمة لمدة عامين',
          ],
          restrictions: ['تفعيل مباشر على حسابك الشخصي بدون فقدان تصميماتك السابقة'],
        },
        {
          slug: 'canva-pro-3y-team-edu',
          duration: '3_years',
          price: 30.0,
          features: [
            '✨ تصميم احترافي بلا حدود لمدة 3 سنوات (36 شهراً)',
            '🖼️ مكتبة ضخمة من القوالب الجاهزة للإعلانات والعروض التقديمية',
            '🤖 أدوات الذكاء الاصطناعي المتقدمة Canva AI',
            '📸 صور وعناصر Premium وخطوط حصرية غير محدودة',
            '✂️ أدوات تعديل متقدمة وإزالة الخلفية السحرية',
            '👥 العمل الجماعي ومشاركة التصاميم مع أعضاء الفريق',
            '☁️ حفظ وتنظيم التصاميم داخل مساحة عمل آمنة',
            '🛡️ ضمان كامل طيلة فترة الاشتراك (3 سنوات)',
          ],
          restrictions: ['اشتراك Team Edu رسمي على بريدك الإلكتروني الشخصي'],
        },
      ],
    },

    // 6) Spotify Premium
    {
      slug: 'spotify-premium',
      categorySlug: 'entertainment',
      provider: 'Spotify',
      deliveryMethod: 'TEAM_INVITE',
      isPublished: true,
      isDemo: false,
      sortOrder: 6,
      translations: {
        ar: {
          name: 'Spotify Premium',
          tagline: 'استماع غير محدود للموسيقى والبودكاست بدون إعلانات وبجودة صوت عالية',
          description:
            'استمتع بملايين الأغاني العربية والعالمية، بدون أي إعلانات مزعجة، مع إمكانية التحميل والاستماع دون إنترنت، واقتراحات ذكية متوافقة مع ذوقك الموسيقي.',
        },
        fr: {
          name: 'Spotify Premium',
          tagline: 'Musique et podcasts illimités sans publicité en haute fidélité',
          description:
            'Écoutez des millions de titres arabes et internationaux, sans coupures publicitaires, avec téléchargement hors-connexion et recommandations intelligentes.',
        },
        en: {
          name: 'Spotify Premium',
          tagline: 'Unlimited ad-free music and podcasts in high fidelity audio',
          description:
            'Enjoy millions of songs and podcasts ad-free, download tracks for offline listening anywhere, and get smart personalized music recommendations.',
        },
      },
      variants: [
        {
          slug: 'spotify-premium-3m',
          duration: '3_months',
          price: 30.0,
          features: [
            '🎧 مكتبة موسيقية ضخمة: ملايين الأغاني العربية والأجنبية',
            '🚫 استماع بدون إعلانات: استمتع بموسيقاك المفضلة دون مقاطعة',
            '📥 الاستماع دون إنترنت: حمّل أغانيك واستمع في أي وقت وأي مكان',
            '🔊 جودة صوت فائقة النقاء (High Fidelity Audio)',
            '❤️ قوائم تشغيل خاصة وتخطي غير محدود للأغاني',
            '🤖 اقتراحات موسيقية ذكية مبنية على ذوقك',
            '🛡️ ضمان استمرارية طيلة 3 أشهر',
          ],
          restrictions: ['تفعيل عبر دعوة عائلة رسمية على حسابك الشخصي'],
        },
      ],
    },

    // 7) Adobe Express Premium
    {
      slug: 'adobe-express-premium',
      categorySlug: 'design',
      provider: 'Adobe',
      deliveryMethod: 'VOUCHER_CODE',
      isPublished: true,
      isDemo: false,
      sortOrder: 7,
      translations: {
        ar: {
          name: 'Adobe Express Premium',
          tagline: 'أدوات التصميم الاحترافي والذكاء الاصطناعي من Adobe بدون بطاقة بنكية',
          description:
            'تفعيل اشتراك Adobe Express Premium على حساب Adobe الخاص بك للاستفادة من ملايين القوالب، خطوط Adobe Fonts، أدوات الذكاء الاصطناعي Generative AI، بدون الحاجة لإضافة وسيلة دفع دولية.',
        },
        fr: {
          name: 'Adobe Express Premium',
          tagline: 'La puissance créative et l’IA générative d’Adobe sans carte bancaire',
          description:
            'Activez Adobe Express Premium directement sur votre compte Adobe personnel pour profiter des templates premium, de la bibliothèque Adobe Fonts, de l’IA générative Firefly, sans aucune carte bancaire requise.',
        },
        en: {
          name: 'Adobe Express Premium',
          tagline: 'Professional design tools and Adobe Firefly AI with no credit card required',
          description:
            'Activate Adobe Express Premium on your own Adobe account to unlock premium templates, Adobe Fonts, Firefly Generative AI, and brand kits without needing an international credit card.',
        },
      },
      variants: [
        {
          slug: 'adobe-express-6m',
          duration: '6_months',
          price: 10.0,
          features: [
            '✨ اشتراك Premium لمدة 6 أشهر كاملة',
            '👤 تفعيل على حساب Adobe الخاص بك (جديد أو موجود مسبقاً)',
            '💳 بدون بطاقة بنكية: لا حاجة لإضافة أي وسيلة دفع',
            '🔄 متاح للمشتركين الجدد والحاليين مع إمكانية التمديد',
            '🖼️ تصاميم احترافية للمنشورات والإعلانات بسهولة',
            '🤖 أدوات الذكاء الاصطناعي Firefly لتوليد وتعديل المحتوى الإبداعي',
            '🛡️ ضمان التفعيل الرسمي طيلة 6 أشهر',
          ],
          restrictions: ['لا يتطلب بطاقة بنكية دولية للتفعيل'],
        },
        {
          slug: 'adobe-express-12m',
          duration: '1_year',
          price: 20.0,
          features: [
            '✨ اشتراك Premium لمدة 12 شهراً (سنة كاملة)',
            '👤 تفعيل على حساب Adobe الخاص بك (جديد أو موجود مسبقاً)',
            '💳 بدون بطاقة بنكية: لا حاجة لإضافة وسيلة دفع لإتمام التفعيل',
            '🔄 متاح للمشتركين الحاليين مع إمكانية تمديد الاشتراك حسب سياسة Adobe',
            '🚀 تصميم احترافي بسهولة: منشورات وإعلانات وتصاميم مميزة',
            '🤖 أدوات الذكاء الاصطناعي الإبداعية ومكتبة خطوط Adobe Fonts',
            '🛡️ ضمان التفعيل الرسمي طيلة سنة كاملة',
          ],
          restrictions: ['لا يتطلب بطاقة بنكية دولية للتفعيل'],
        },
      ],
    },

    // 8) CapCut Pro
    {
      slug: 'capcut-pro',
      categorySlug: 'video',
      provider: 'ByteDance',
      deliveryMethod: 'CREDENTIALS_PROVISION',
      isPublished: true,
      isDemo: false,
      sortOrder: 8,
      translations: {
        ar: {
          name: 'CapCut Pro',
          tagline: 'برنامج المونتاج السريع وصناعة الفيديوهات الاحترافية للشبكات الاجتماعية',
          description:
            'الوصول الكامل لمميزات CapCut Pro الاحترافية، تفريغ صوتي وترجمة تلقائية بعدة لغات، تصدير 4K 60fps بدون علامة مائية، مؤثرات وفلاتر VIP حصرية، وأدوات الذكاء الاصطناعي للمونتاج.',
        },
        fr: {
          name: 'CapCut Pro',
          tagline: 'La suite de montage vidéo dynamique pour créateurs de contenu',
          description:
            'Profitez de toutes les fonctionnalités VIP de CapCut Pro : sous-titrage automatique multi-langues, export 4K haute résolution sans filigrane, effets VIP exclusifs et outils de retouche par IA.',
        },
        en: {
          name: 'CapCut Pro',
          tagline: 'Smart video editing powerhouse for social media creators',
          description:
            'Full access to CapCut Pro features: automatic multi-language captions, crisp 4K 60fps exports without watermark, exclusive VIP transitions and effects, and AI video generators.',
        },
      },
      variants: [
        {
          slug: 'capcut-pro-800cr-1m',
          duration: '1_month',
          price: 20.0,
          features: [
            '✅ الوصول الكامل إلى مميزات CapCut Pro الاحترافية',
            '⚡ رصيد ~800 كوينز ذكاء اصطناعي (800 AI Credits)',
            '🎥 أدوات احترافية لتحرير ومونتاج الفيديوهات وتصدير 4K',
            '✨ مؤثرات وفلاتر وانتقالات VIP حصرية بدون علامة مائية',
            '📝 أدوات متقدمة لإضافة النصوص والترجمة التلقائية (Auto-captions)',
            '🎵 مكتبة موسيقى ومؤثرات صوتية مرخصة',
            '🚀 أدوات الذكاء الاصطناعي (AI) المتاحة ضمن الاشتراك',
            '🛡️ ضمان استمرارية كامل لمدة 30 يوماً',
            '📩 التسليم: Email + Password + Invite Link',
          ],
          restrictions: ['متوافق مع أجهزة الكمبيوتر والهواتف الذكية'],
        },
        {
          slug: 'capcut-pro-1600cr-1m',
          duration: '1_month',
          price: 30.0,
          features: [
            '✅ الوصول الكامل إلى مميزات CapCut Pro الاحترافية',
            '⚡ رصيد مضاعف ~1600 كوينز ذكاء اصطناعي (1600 AI Credits)',
            '🎥 أدوات احترافية لتحرير ومونتاج الفيديوهات وتصدير 4K 60fps',
            '✨ مؤثرات وفلاتر وانتقالات VIP حصرية',
            '📝 أدوات متقدمة لإضافة النصوص وتوليد الترجمة التلقائية',
            '🎵 مكتبة صوتيات وموسيقى شاملة',
            '🚀 أدوات الذكاء الاصطناعي للمونتاج وتصفية الصوت',
            '🛡️ ضمان استمرارية كامل لمدة 30 يوماً',
            '📩 التسليم: Email + Password + Invite Link',
          ],
          restrictions: ['متوافق مع أجهزة الكمبيوتر والهواتف الذكية'],
        },
        {
          slug: 'capcut-pro-team-5seats-1m',
          duration: '1_month',
          price: 40.0,
          features: [
            '✅ حساب Admin Team CapCut Pro كامل الصلاحيات',
            '👥 إمكانية إضافة حتى 5 مستخدمين مستقلين (5 Seats)',
            '🎥 أدوات احترافية لتحرير ومونتاج الفيديوهات بدقة 4K',
            '✨ مكتبة كاملة من المؤثرات والفلاتر والانتقالات VIP',
            '📝 تفريغ صوتي وترجمة تلقائية بالعربية والفرنسية والإنجليزية',
            '🎵 مكتبة موسيقى ومؤثرات صوتية للأعمال التجارية',
            '🚀 كافة أدوات الذكاء الاصطناعي (AI) المتاحة لفريق العمل',
            '🛡️ ضمان استبدال ودعم فني كامل طيلة 30 يوماً',
            '📩 التسليم: Email + Password + Invite Link',
          ],
          restrictions: ['لوحة تحكم إدارية مخصصة لفريق عمل حتى 5 أفراد'],
        },
      ],
    },

    // 9) Claude Pro (Anthropic)
    {
      slug: 'claude-pro',
      categorySlug: 'ai',
      provider: 'Anthropic',
      deliveryMethod: 'OFFLINE_TRANSFER',
      isPublished: true,
      isDemo: false,
      sortOrder: 9,
      translations: {
        ar: {
          name: 'Claude Pro',
          tagline: 'مساعد الذكاء الاصطناعي الأفضل في التحليل الدقيق وصياغة الأكواد',
          description:
            'وصول متميز إلى نماذج Claude 3.5 Sonnet مع سعة استخدام مضاعفة 5 مرات في أوقات الذروة، ومساحات عمل Projects و ميزة Artifacts التفاعلية.',
        },
        fr: {
          name: 'Claude Pro',
          tagline: 'Assistant IA de pointe pour l’analyse complexe et le code',
          description:
            'Accès prioritaire à Claude 3.5 Sonnet avec 5x plus d’utilisation pendant les heures de pointe, espaces de travail Projects et Artifacts interactifs.',
        },
        en: {
          name: 'Claude Pro',
          tagline: 'Advanced AI assistant with high-reasoning and coding power',
          description:
            'Priority access to Claude 3.5 Sonnet with 5x higher usage limits during peak hours, Projects workspaces, and interactive Artifacts.',
        },
      },
      variants: [
        {
          slug: 'claude-pro-1m',
          duration: '1_month',
          price: 79.0,
          features: [
            'وصول كامل لنموذج Claude 3.5 Sonnet الأحدث عالمياً',
            'ميزة Projects لتنظيم المستندات والملفات الكبيرة',
            'ميزات Artifacts التفاعلية لتطوير واجهات الويب',
            'دعم فني محلي من Tooly.tn طيلة فترة الاشتراك',
            'دعوة رسمية على بريدك الإلكتروني في أقل من 15 دقيقة',
          ],
          restrictions: ['يخضع لحدود الاستخدام القياسية الخاصة بشركة Anthropic'],
        },
        {
          slug: 'claude-pro-3m',
          duration: '3_months',
          price: 225.0,
          features: [
            'اشتراك فصلي موفر لمدة 3 أشهر كاملة',
            'وصول كامل لنموذج Claude 3.5 Sonnet',
            'مساحات Projects و Artifacts',
            'ضمان كامل طيلة 90 يوماً مع أولوية الدعم والتجديد',
          ],
          restrictions: ['يخضع لسياسات Anthropic القياسية'],
        },
      ],
    },

    // 10) Cursor Pro (Anysphere)
    {
      slug: 'cursor-pro',
      categorySlug: 'developer',
      provider: 'Anysphere',
      deliveryMethod: 'OFFLINE_TRANSFER',
      isPublished: true,
      isDemo: false,
      sortOrder: 10,
      translations: {
        ar: {
          name: 'Cursor Pro',
          tagline: 'محرر الأكواد الذكي المدعوم بالذكاء الاصطناعي الأقوى عالمياً',
          description:
            'تعديل كامل مستودع الأكواد (Codebase Indexing) ومساعد محادثة ذكي داخل المحرر مع 500 طلب سريع لـ Claude 3.5 Sonnet شهرياً.',
        },
        fr: {
          name: 'Cursor Pro',
          tagline: 'L’éditeur de code nouvelle génération alimenté par l’IA',
          description:
            'Indexation complète de votre base de code et complétion intelligente en ligne avec 500 requêtes rapides Claude 3.5 Sonnet par mois.',
        },
        en: {
          name: 'Cursor Pro',
          tagline: 'AI-first code editor designed for pair-programming and refactoring',
          description:
            'Full codebase indexing, multi-file edits, ultra-fast completions, and 500 fast Claude 3.5 Sonnet requests per month.',
        },
      },
      variants: [
        {
          slug: 'cursor-pro-1m',
          duration: '1_month',
          price: 89.0,
          features: [
            '500 طلب سريع لنموذج Claude 3.5 Sonnet شهرياً',
            'استخدام غير محدود للنماذج القياسية',
            'فهم وفهرسة كامل مستودع الأكواد الخاص بمشروعك',
            'تعديل ملفات متعددة في وقت واحد بنقرة واحدة',
            'تفعيل في أقل من 15 دقيقة مع ضمان كامل',
          ],
          restrictions: ['مخصص لمطور واحد ولا يسمح بمشاركة جلسات العمل'],
        },
      ],
    },

    // =========================================================================
    // GAME TOP-UP & DIAMOND RECHARGE CATALOG (AR / FR / EN)
    // =========================================================================

    // G1) Free Fire Diamonds
    {
      slug: 'free-fire-diamonds',
      categorySlug: 'gaming',
      productType: ProductType.GAME_TOPUP,
      provider: 'Garena',
      deliveryMethod: 'DIRECT_PLAYER_ID',
      requiresPlayerId: true,
      playerIdLabel: {
        ar: 'معرف لاعب فري فاير (Free Fire Player ID)',
        fr: 'ID Joueur Free Fire (Player ID)',
        en: 'Free Fire Player ID',
      },
      playerIdPlaceholder: '1984726510',
      isPublished: true,
      isDemo: false,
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
            ar: [
              '💎 100 جوهرة أصلية + 10 جواهر مكافأة مجانية',
              '⚡ شحن فوري مباشر عبر Player ID فقط',
              '🔒 لا نطلب كلمة المرور أو بيانات الحساب إطلاقاً',
              '🇹🇳 دفع سهل بالدينار التونسي (D17 / Flouci / تحويل)',
            ],
            fr: [
              '💎 100 Diamants officiels + 10 Diamants bonus',
              '⚡ Crédit direct et rapide via Player ID uniquement',
              '🔒 Aucun mot de passe requis pour la recharge',
              '🇹🇳 Paiement local en Dinars Tunisiens (D17 / Flouci)',
            ],
            en: [
              '💎 100 Official Diamonds + 10 Bonus Diamonds',
              '⚡ Fast direct top-up via Player ID only',
              '🔒 Zero account password or login required',
              '🇹🇳 Easy local payment in Tunisian Dinars (TND)',
            ],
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
            ar: [
              '💎 310 جوهرة أصلية + 31 جوهرة مكافأة مجانية',
              '🔥 كافية لتفعيل Booyah Pass الشهري',
              '⚡ شحن مباشر عبر Player ID في دقائق',
              '🛡️ ضمان وصول الرصيد 100% من Tooly.tn',
            ],
            fr: [
              '💎 310 Diamants officiels + 31 Diamants bonus',
              '🔥 Idéal pour débloquer le Booyah Pass mensuel',
              '⚡ Livraison directe sur votre ID en quelques minutes',
              '🛡️ Garantie de réception 100% par Tooly.tn',
            ],
            en: [
              '💎 310 Official Diamonds + 31 Bonus Diamonds',
              '🔥 Enough to unlock the monthly Booyah Pass',
              '⚡ Direct Player ID delivery within minutes',
              '🛡️ 100% delivery guarantee by Tooly.tn',
            ],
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
            ar: [
              '💎 520 جوهرة أصلية + 52 جوهرة مكافأة مجانية',
              '⚡ شحن مباشر وآمن عبر معرف اللاعب (ID)',
              '🎁 مناسب للعروض الموسمية وصناديق الأسلحة',
            ],
            fr: [
              '💎 520 Diamants officiels + 52 Diamants bonus',
              '⚡ Recharge directe et sécurisée par ID Joueur',
              '🎁 Parfait pour les packs saisonniers et skins d’armes',
            ],
            en: [
              '💎 520 Official Diamonds + 52 Bonus Diamonds',
              '⚡ Safe direct recharge via Player ID',
              '🎁 Great for seasonal bundles and weapon crates',
            ],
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
            ar: [
              '💎 1060 جوهرة أصلية + 106 جوهرة مكافأة مجانية',
              '🏆 الباقة الأكثر طلباً للاعبين المحترفين في تونس',
              '⚡ تنفيذ أولوية عبر الدعم المباشر',
            ],
            fr: [
              '💎 1060 Diamants officiels + 106 Diamants bonus',
              '🏆 Le pack préféré des joueurs réguliers en Tunisie',
              '⚡ Traitement prioritaire par notre équipe',
            ],
            en: [
              '💎 1060 Official Diamonds + 106 Bonus Diamonds',
              '🏆 Most popular bundle for competitive players in Tunisia',
              '⚡ Priority fulfillment by our local team',
            ],
          },
          restrictions: {
            ar: ['يرجى التأكد من صحة معرف اللاعب (Player ID) قبل تأكيد الطلب'],
            fr: ['Vérifiez attentivement votre Player ID avant de valider la commande'],
            en: ['Please double-check your Player ID before confirming the order'],
          },
        },
      ],
    },

    // G2) Mobile Legends: Bang Bang (MLBB)
    {
      slug: 'mobile-legends-diamonds',
      categorySlug: 'gaming',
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

    // G3) PUBG Mobile UC
    {
      slug: 'pubg-mobile-uc',
      categorySlug: 'gaming',
      productType: ProductType.GAME_TOPUP,
      provider: 'Tencent / Krafton',
      deliveryMethod: 'DIRECT_PLAYER_ID',
      requiresPlayerId: true,
      playerIdLabel: {
        ar: 'معرف لاعب ببجي موبايل (PUBG Character ID)',
        fr: 'ID Personnage PUBG Mobile (Character ID)',
        en: 'PUBG Mobile Character ID',
      },
      playerIdPlaceholder: '51234567890',
      isPublished: true,
      isDemo: false,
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

    // G4) Valorant Points (VP)
    {
      slug: 'valorant-points-vp',
      categorySlug: 'gaming',
      productType: ProductType.GAME_TOPUP,
      provider: 'Riot Games',
      deliveryMethod: 'VOUCHER_CODE',
      requiresPlayerId: true,
      playerIdLabel: {
        ar: 'معرف Riot ID مع التاغ (مثال: Player#EUW)',
        fr: 'Riot ID complet avec Tag (ex: Player#EUW)',
        en: 'Full Riot ID with Tag (e.g. Player#EUW)',
      },
      playerIdPlaceholder: 'TunisianAce#EUW',
      isPublished: true,
      isDemo: false,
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

    // G5) eFootball Coins
    {
      slug: 'efootball-coins',
      categorySlug: 'gaming',
      productType: ProductType.GAME_TOPUP,
      provider: 'Konami',
      deliveryMethod: 'MANUAL_SUPPORT',
      requiresPlayerId: true,
      playerIdLabel: {
        ar: 'منصة اللعب ومعرف الحساب (Mobile Konami ID / PSN / Steam)',
        fr: 'Plateforme & ID Compte (Mobile / PlayStation / Steam)',
        en: 'Platform & Account ID (Mobile / PlayStation / Steam)',
      },
      playerIdPlaceholder: 'Mobile — Konami ID / User ID',
      isPublished: true,
      isDemo: false,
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

    // G6) Roblox Robux
    {
      slug: 'roblox-robux',
      categorySlug: 'gaming',
      productType: ProductType.GAME_TOPUP,
      provider: 'Roblox Corp',
      deliveryMethod: 'VOUCHER_CODE',
      requiresPlayerId: false,
      playerIdLabel: {
        ar: 'اسم مستخدم Roblox (اختياري)',
        fr: 'Nom d’utilisateur Roblox (optionnel)',
        en: 'Roblox Username (optional)',
      },
      playerIdPlaceholder: 'RobloxPlayerTN',
      isPublished: true,
      isDemo: false,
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

  for (const prodData of productsSeed) {
    const categoryId = categoryMap.get(prodData.categorySlug);
    if (!categoryId) {
      console.warn(`Category slug not found: ${prodData.categorySlug}`);
      continue;
    }

    const product = await prisma.product.create({
      data: {
        slug: prodData.slug,
        categoryId,
        productType: ('productType' in prodData && prodData.productType) ? prodData.productType : ProductType.SUBSCRIPTION,
        provider: prodData.provider,
        deliveryMethod: prodData.deliveryMethod,
        requiresPlayerId: ('requiresPlayerId' in prodData) ? Boolean(prodData.requiresPlayerId) : false,
        playerIdLabel: ('playerIdLabel' in prodData && prodData.playerIdLabel) ? prodData.playerIdLabel : undefined,
        playerIdPlaceholder: ('playerIdPlaceholder' in prodData && prodData.playerIdPlaceholder) ? prodData.playerIdPlaceholder : null,
        isPublished: prodData.isPublished,
        isDemo: prodData.isDemo,
        sortOrder: prodData.sortOrder,
        iconUrl: ('iconUrl' in prodData && prodData.iconUrl) ? prodData.iconUrl : null,
      },
    });

    // Localized content for product (3 languages)
    for (const locale of ['ar', 'fr', 'en'] as const) {
      const trans = prodData.translations[locale];
      await prisma.localizedContent.create({
        data: {
          entityType: 'product',
          entityId: product.id,
          locale,
          name: trans.name,
          tagline: trans.tagline,
          description: trans.description,
        },
      });
    }

    // Variants for product
    for (const vData of prodData.variants) {
      await prisma.planVariant.create({
        data: {
          productId: product.id,
          slug: vData.slug,
          duration: vData.duration,
          price: vData.price,
          currency: 'TND',
          isAvailable: true,
          isDemo: false,
          features: vData.features,
          restrictions: vData.restrictions,
        },
      });
    }
  }

  // 6. Ensure default demo customer exists
  await prisma.user.upsert({
    where: { email: 'demo-customer@tooly.tn' },
    update: {},
    create: {
      email: 'demo-customer@tooly.tn',
      name: 'Amine Ben Salah',
      phone: '+21698000000',
      passwordHash: '$argon2id$v=19$m=65536,t=3,p=4$dummyhashforseed$demo',
      role: Role.CUSTOMER,
      isActive: true,
    },
  });

  console.log(`✅ Seeding completed successfully!`);
  console.log(`   - 6 Categories created`);
  console.log(`   - 13 Catalog options created (Durations + Delivery methods)`);
  console.log(`   - ${productsSeed.length} Products created with 3-language localized contents`);
  const totalVariants = productsSeed.reduce((acc, p) => acc + p.variants.length, 0);
  console.log(`   - ${totalVariants} Plan Variants created`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
