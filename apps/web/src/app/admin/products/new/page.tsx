'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, AlertCircle, Sparkles, CheckCircle2, RefreshCw, Gamepad2, Layers } from 'lucide-react';
import {
  AdminProductType,
  autoTranslateAdminBatch,
  createAdminProduct,
  fetchAdminCatalogOptions,
  fetchAdminCategories,
} from '@/lib/api/admin';
import { fetchCatalogOptions } from '@/lib/api/catalog';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

type PackLocale = 'ar' | 'fr' | 'en';

interface SelectChoice {
  code: string;
  label: string;
}

const LOCALE_TABS: Array<{ key: PackLocale; label: string }> = [
  { key: 'ar', label: 'العربية (AR)' },
  { key: 'fr', label: 'Français (FR)' },
  { key: 'en', label: 'English (EN)' },
];

const DEFAULT_DELIVERIES: SelectChoice[] = [
  { code: 'OFFLINE_TRANSFER', label: 'طلب عبر التحويل أو الدفع المحلي (تونس)' },
  { code: 'MANUAL_SUPPORT', label: 'تفعيل يدوي سريع عبر دعم Tooly.tn' },
  { code: 'TEAM_INVITE', label: 'دعوة مساحة عمل رسمية على بريدك الشخصي' },
  { code: 'CREDENTIALS_PROVISION', label: 'إعداد وتسليم بيانات حساب مخصص وآمن' },
  { code: 'VOUCHER_CODE', label: 'تسليم كود تفعيل فوري عبر البريد' },
  { code: 'DIRECT_PLAYER_ID', label: 'شحن مباشر وفوري عبر معرف اللاعب (Player ID)' },
];

const DEFAULT_DURATIONS: SelectChoice[] = [
  { code: '1_month', label: 'شهر واحد (1_month)' },
  { code: '3_months', label: '3 أشهر (3_months)' },
  { code: '6_months', label: '6 أشهر (6_months)' },
  { code: '1_year', label: 'سنة كاملة (1_year)' },
  { code: 'lifetime', label: 'مدى الحياة (lifetime)' },
];

const DEFAULT_CATEGORIES: SelectChoice[] = [
  { code: 'ai', label: 'الذكاء الاصطناعي (ai)' },
  { code: 'design', label: 'التصميم والجرافيك (design)' },
  { code: 'video', label: 'المونتاج وصناعة الفيديو (video)' },
  { code: 'productivity', label: 'الإنتاجية (productivity)' },
  { code: 'developer', label: 'أدوات المطورين (developer)' },
  { code: 'gaming', label: 'شحن الألعاب والجواهر (gaming)' },
];

function linesToArray(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export default function NewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [translationSuccess, setTranslationSuccess] = useState<string | null>(null);
  const [packLocale, setPackLocale] = useState<PackLocale>('ar');
  const [categoryChoices, setCategoryChoices] =
    useState<SelectChoice[]>(DEFAULT_CATEGORIES);
  const [deliveryChoices, setDeliveryChoices] =
    useState<SelectChoice[]>(DEFAULT_DELIVERIES);
  const [durationChoices, setDurationChoices] =
    useState<SelectChoice[]>(DEFAULT_DURATIONS);

  const [form, setForm] = useState({
    slug: '',
    productType: 'SUBSCRIPTION' as AdminProductType,
    categorySlug: 'ai',
    provider: '',
    deliveryMethod: 'OFFLINE_TRANSFER',
    requiresPlayerId: false,
    playerIdLabel: {
      ar: 'معرف اللاعب (Player ID)',
      fr: 'ID Joueur (Player ID)',
      en: 'Player ID',
    },
    playerIdPlaceholder: '1984726510',
    isPublished: true,
    sortOrder: 0,
    name: { ar: '', fr: '', en: '' },
    tagline: { ar: '', fr: '', en: '' },
    description: { ar: '', fr: '', en: '' },
    variantSlug: '',
    duration: '1_month',
    price: 79.0,
    featuresText: {
      ar: 'وصول متميز للخدمة\nدعم فني محلي من Tooly.tn',
      fr: 'Accès complet au service\nSupport local Tooly.tn',
      en: 'Full plan access\nLocal Tooly.tn support',
    },
    restrictionsText: {
      ar: 'استخدام مطابق لشروط المزود القياسية',
      fr: 'Usage conforme aux conditions officielles',
      en: 'Subject to official provider terms',
    },
  });

  useEffect(() => {
    let mounted = true;
    const loadChoices = async () => {
      try {
        const cats = await fetchAdminCategories().catch(() => []);
        if (mounted && Array.isArray(cats) && cats.length > 0) {
          setCategoryChoices(
            cats.map((c: any) => ({
              code: c.slug,
              label: `${c.name?.ar || c.slug} (${c.slug})`,
            })),
          );
        }
      } catch {
        // Keep fallback
      }

      try {
        const adminOpts = await fetchAdminCatalogOptions();
        if (!mounted) return;
        if (adminOpts.deliveryMethods?.length) {
          setDeliveryChoices(
            adminOpts.deliveryMethods.map((o) => ({
              code: o.code,
              label: `${o.label.ar} (${o.code})`,
            })),
          );
        }
        if (adminOpts.durations?.length) {
          setDurationChoices(
            adminOpts.durations.map((o) => ({
              code: o.code,
              label: `${o.label.ar} (${o.code})`,
            })),
          );
        }
      } catch {
        try {
          const publicOpts = await fetchCatalogOptions('ar', 'no-store');
          if (!mounted) return;
          if (publicOpts.deliveryMethods?.length) {
            setDeliveryChoices(
              publicOpts.deliveryMethods.map((o) => ({
                code: o.code,
                label: `${o.label} (${o.code})`,
              })),
            );
          }
          if (publicOpts.durations?.length) {
            setDurationChoices(
              publicOpts.durations.map((o) => ({
                code: o.code,
                label: `${o.label} (${o.code})`,
              })),
            );
          }
        } catch {
          // Keep defaults
        }
      }
    };
    loadChoices();
    return () => {
      mounted = false;
    };
  }, []);

  const handleAutoTranslate = async () => {
    if (!form.name.ar && !form.featuresText.ar) {
      setError('يرجى إدخال اسم المنتج وميزات الباقة باللغة العربية أولاً لتوليد الترجمة.');
      return;
    }

    setTranslating(true);
    setError(null);
    setTranslationSuccess(null);

    try {
      const res = await autoTranslateAdminBatch({
        product: {
          name: form.name.ar || '',
          tagline: form.tagline.ar || '',
          description: form.description.ar || '',
        },
        packs: [
          {
            index: 0,
            featuresText: form.featuresText.ar || '',
            restrictionsText: form.restrictionsText.ar || '',
          },
        ],
        sourceLocale: 'ar',
        targetLocales: ['fr', 'en'],
      });

      setForm((prev) => {
        let updated = { ...prev };
        if (res?.product) {
          updated.name = {
            ...updated.name,
            fr: res.product.name.fr || updated.name.fr,
            en: res.product.name.en || updated.name.en,
          };
          updated.tagline = {
            ...updated.tagline,
            fr: res.product.tagline.fr || updated.tagline.fr,
            en: res.product.tagline.en || updated.tagline.en,
          };
          updated.description = {
            ...updated.description,
            fr: res.product.description.fr || updated.description.fr,
            en: res.product.description.en || updated.description.en,
          };
        }
        if (Array.isArray(res?.packs) && res.packs[0]) {
          const packRes = res.packs[0];
          updated.featuresText = {
            ...updated.featuresText,
            fr: packRes.featuresText.fr || updated.featuresText.fr,
            en: packRes.featuresText.en || updated.featuresText.en,
          };
          updated.restrictionsText = {
            ...updated.restrictionsText,
            fr: packRes.restrictionsText.fr || updated.restrictionsText.fr,
            en: packRes.restrictionsText.en || updated.restrictionsText.en,
          };
        }
        return updated;
      });

      setTranslationSuccess('تمت ترجمة بيانات المنتج وميزات الباقة إلى الفرنسية والإنجليزية بنجاح! ✨');
      setTimeout(() => setTranslationSuccess(null), 4000);
    } catch (err: any) {
      setError(err?.message || 'فشل توليد الترجمة التلقائية');
    } finally {
      setTranslating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      slug: form.slug.toLowerCase().trim(),
      productType: form.productType,
      categorySlug: form.categorySlug,
      provider: form.provider.trim(),
      deliveryMethod: form.deliveryMethod,
      requiresPlayerId: form.productType === 'GAME_TOPUP' ? form.requiresPlayerId : false,
      playerIdLabel:
        form.productType === 'GAME_TOPUP'
          ? {
              ar: form.playerIdLabel.ar.trim(),
              fr: form.playerIdLabel.fr.trim(),
              en: form.playerIdLabel.en.trim(),
            }
          : undefined,
      playerIdPlaceholder:
        form.productType === 'GAME_TOPUP'
          ? form.playerIdPlaceholder.trim() || null
          : null,
      isPublished: form.isPublished,
      sortOrder: Number(form.sortOrder),
      name: form.name,
      tagline: form.tagline,
      description: form.description,
      variants: [
        {
          slug: form.variantSlug || `${form.slug}-${form.duration}`,
          duration: form.duration,
          price: Number(form.price),
          isAvailable: true,
          features: {
            ar: linesToArray(form.featuresText.ar),
            fr: linesToArray(form.featuresText.fr),
            en: linesToArray(form.featuresText.en),
          },
          restrictions: {
            ar: linesToArray(form.restrictionsText.ar),
            fr: linesToArray(form.restrictionsText.fr),
            en: linesToArray(form.restrictionsText.en),
          },
        },
      ],
    };

    try {
      await createAdminProduct(payload);
      router.push('/admin/products');
    } catch (err) {
      setError((err as Error).message || 'حدث خطأ أثناء حفظ المنتج.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-start">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2 text-xs text-muted">
            <Link href="/admin/products" className="hover:text-ink flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span>العودة للمنتجات</span>
            </Link>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">إضافة منتج واشتراك جديد</h1>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAutoTranslate}
          isLoading={translating}
          className="gap-2 text-xs font-bold text-tooly-red border-tooly-red/30 hover:bg-tooly-soft-red/20 shadow-xs"
        >
          <Sparkles className="w-4 h-4 text-tooly-red" />
          <span>ترجمة الحزمة والبيانات تلقائياً</span>
        </Button>
      </div>

      {translationSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-control flex items-center justify-between gap-2 shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{translationSuccess}</span>
          </div>
          <span className="text-[10px] text-emerald-700 font-bold bg-white px-2 py-0.5 rounded border border-emerald-200">
            3 لغات مكتملة (AR/FR/EN)
          </span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-danger text-xs rounded-control flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Attributes */}
        <Card className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-line">
            <h3 className="text-sm font-bold text-ink uppercase tracking-wider">
              البيانات الأساسية ونوع الخدمة
            </h3>
            <div className="inline-flex rounded-control border border-line bg-paper p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    productType: 'SUBSCRIPTION',
                    requiresPlayerId: false,
                  })
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-control transition-colors ${
                  form.productType === 'SUBSCRIPTION'
                    ? 'bg-ink text-surface'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>اشتراك رقمي</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    productType: 'GAME_TOPUP',
                    categorySlug: categoryChoices.some((c) => c.code === 'gaming')
                      ? 'gaming'
                      : form.categorySlug,
                    deliveryMethod: deliveryChoices.some(
                      (d) => d.code === 'DIRECT_PLAYER_ID',
                    )
                      ? 'DIRECT_PLAYER_ID'
                      : form.deliveryMethod,
                    requiresPlayerId: true,
                  })
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-control transition-colors ${
                  form.productType === 'GAME_TOPUP'
                    ? 'bg-tooly-red text-surface'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>شحن ألعاب / جواهر</span>
              </button>
            </div>
          </div>

          {form.productType === 'GAME_TOPUP' && (
            <div className="p-4 rounded-control bg-amber-50/70 border border-amber-200/90 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                  <Gamepad2 className="w-4 h-4 text-tooly-red" />
                  <span>إعدادات معرف اللاعب (Player ID / Riot ID / Zone ID)</span>
                </span>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-amber-950 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.requiresPlayerId}
                    onChange={(e) =>
                      setForm({ ...form, requiresPlayerId: e.target.checked })
                    }
                    className="rounded border-amber-300 text-tooly-red focus:ring-tooly-red"
                  />
                  <span>إلزام العميل بإدخال معرف اللاعب عند الطلب</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-amber-950 mb-1">
                    تسمية الحقل (عربي)
                  </label>
                  <input
                    type="text"
                    value={form.playerIdLabel.ar}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        playerIdLabel: { ...form.playerIdLabel, ar: e.target.value },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-surface text-ink text-xs rounded-control border border-amber-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-amber-950 mb-1">
                    تسمية الحقل (فرنسي)
                  </label>
                  <input
                    type="text"
                    value={form.playerIdLabel.fr}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        playerIdLabel: { ...form.playerIdLabel, fr: e.target.value },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-surface text-ink text-xs rounded-control border border-amber-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-amber-950 mb-1">
                    تسمية الحقل (إنجليزي)
                  </label>
                  <input
                    type="text"
                    value={form.playerIdLabel.en}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        playerIdLabel: { ...form.playerIdLabel, en: e.target.value },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-surface text-ink text-xs rounded-control border border-amber-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-amber-950 mb-1">
                    مثال (Placeholder)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.playerIdPlaceholder}
                    onChange={(e) =>
                      setForm({ ...form, playerIdPlaceholder: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 bg-surface text-ink text-xs font-mono rounded-control border border-amber-200"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">الرمز التعريفي (Slug)</label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="e.g. cursor-pro"
                className="w-full px-3 py-2 bg-paper text-ink text-xs rounded-control border border-line focus:outline-none focus:border-tooly-red font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">التصنيف</label>
              <select
                value={form.categorySlug}
                onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
                className="w-full px-3 py-2 bg-paper text-ink text-xs rounded-control border border-line focus:outline-none focus:border-tooly-red"
              >
                {categoryChoices.map((cat) => (
                  <option key={cat.code} value={cat.code}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">المزود (Provider)</label>
              <input
                type="text"
                required
                value={form.provider}
                onChange={(e) => setForm({ ...form, provider: e.target.value })}
                placeholder="e.g. Anthropic, Canva, OpenAI"
                className="w-full px-3 py-2 bg-paper text-ink text-xs rounded-control border border-line focus:outline-none focus:border-tooly-red"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                طريقة التفعيل والتسليم
              </label>
              <select
                value={form.deliveryMethod}
                onChange={(e) => setForm({ ...form, deliveryMethod: e.target.value })}
                className="w-full px-3 py-2 bg-paper text-ink text-xs rounded-control border border-line focus:outline-none focus:border-tooly-red"
              >
                {deliveryChoices.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        {/* Localized Content */}
        <Card className="p-6 space-y-4">
          <h3 className="text-sm font-bold text-ink uppercase tracking-wider pb-2 border-b border-line">
            المحتوى متعدد اللغات (عربية • فرنسية • إنجليزية)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">الاسم بالعربية</label>
              <input
                type="text"
                required
                value={form.name.ar}
                onChange={(e) => setForm({ ...form, name: { ...form.name, ar: e.target.value } })}
                placeholder="مثال: كانفا برو"
                className="w-full px-3 py-2 bg-paper text-ink text-xs rounded-control border border-line"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">الاسم بالفرنسية</label>
              <input
                type="text"
                required
                value={form.name.fr}
                onChange={(e) => setForm({ ...form, name: { ...form.name, fr: e.target.value } })}
                placeholder="Canva Pro"
                className="w-full px-3 py-2 bg-paper text-ink text-xs rounded-control border border-line"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">الاسم بالإنجليزية</label>
              <input
                type="text"
                required
                value={form.name.en}
                onChange={(e) => setForm({ ...form, name: { ...form.name, en: e.target.value } })}
                placeholder="Canva Pro"
                className="w-full px-3 py-2 bg-paper text-ink text-xs rounded-control border border-line"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">الوصف المختصر (عربي)</label>
              <input
                type="text"
                required
                value={form.tagline.ar}
                onChange={(e) => setForm({ ...form, tagline: { ...form.tagline, ar: e.target.value } })}
                className="w-full px-3 py-2 bg-paper text-ink text-xs rounded-control border border-line"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">الوصف المختصر (فرنسي)</label>
              <input
                type="text"
                required
                value={form.tagline.fr}
                onChange={(e) => setForm({ ...form, tagline: { ...form.tagline, fr: e.target.value } })}
                className="w-full px-3 py-2 bg-paper text-ink text-xs rounded-control border border-line"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">الوصف المختصر (إنجليزي)</label>
              <input
                type="text"
                required
                value={form.tagline.en}
                onChange={(e) => setForm({ ...form, tagline: { ...form.tagline, en: e.target.value } })}
                className="w-full px-3 py-2 bg-paper text-ink text-xs rounded-control border border-line"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">الوصف الكامل (عربي)</label>
              <textarea
                rows={3}
                required
                value={form.description.ar}
                onChange={(e) => setForm({ ...form, description: { ...form.description, ar: e.target.value } })}
                className="w-full px-3 py-2 bg-paper text-ink text-xs rounded-control border border-line"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">الوصف الكامل (فرنسي)</label>
              <textarea
                rows={3}
                required
                value={form.description.fr}
                onChange={(e) => setForm({ ...form, description: { ...form.description, fr: e.target.value } })}
                className="w-full px-3 py-2 bg-paper text-ink text-xs rounded-control border border-line"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">الوصف الكامل (إنجليزي)</label>
              <textarea
                rows={3}
                required
                value={form.description.en}
                onChange={(e) => setForm({ ...form, description: { ...form.description, en: e.target.value } })}
                className="w-full px-3 py-2 bg-paper text-ink text-xs rounded-control border border-line"
              />
            </div>
          </div>
        </Card>

        {/* Plan Variant & Price in TND */}
        <Card className="p-6 space-y-4">
          <h3 className="text-sm font-bold text-ink uppercase tracking-wider pb-2 border-b border-line">
            الخطة الأولية والتسعير بالدينار التونسي (TND)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">المدة</label>
              <select
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="w-full px-3 py-2 bg-paper text-ink text-xs rounded-control border border-line"
              >
                {durationChoices.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">السعر الصافي بالدينار التونسي</label>
              <input
                type="number"
                step="0.5"
                min="0"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 bg-paper text-ink text-xs rounded-control border border-line font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">حالة النشر الفوري</label>
              <label className="flex items-center gap-2 mt-2 cursor-pointer text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  className="rounded text-tooly-red focus:ring-tooly-red"
                />
                <span>نشر فوري في المتجر</span>
              </label>
            </div>
          </div>

          <div className="pt-2 space-y-3 border-t border-line">
            <div className="flex items-center justify-between flex-wrap gap-2 bg-paper px-3 py-2 rounded-control border border-line">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-ink">
                  ميزات وقيود الباقة باللغات الثلاث:
                </span>
                <button
                  type="button"
                  onClick={handleAutoTranslate}
                  disabled={translating}
                  title="توليد الترجمة الفرنسية والإنجليزية من الميزات والقيود العربية"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-control text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 transition-colors shadow-2xs"
                >
                  {translating ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-700" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  )}
                  <span>ترجمة الباقة تلقائياً</span>
                </button>
              </div>
              <div role="tablist" className="flex items-center gap-1.5">
                {LOCALE_TABS.map((tab) => {
                  const active = packLocale === tab.key;
                  const count =
                    linesToArray(form.featuresText[tab.key]).length +
                    linesToArray(form.restrictionsText[tab.key]).length;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setPackLocale(tab.key)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-control text-xs font-bold transition-colors ${
                        active
                          ? 'bg-tooly-red text-surface shadow-sm'
                          : 'bg-surface text-muted hover:text-ink border border-line'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`px-1.5 rounded-full text-[10px] font-mono ${
                          active
                            ? 'bg-surface/20 text-surface'
                            : 'bg-paper text-muted'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              dir={packLocale === 'ar' ? 'rtl' : 'ltr'}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  الميزات ({packLocale.toUpperCase()}) — سطر لكل ميزة
                </label>
                <textarea
                  rows={3}
                  value={form.featuresText[packLocale]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      featuresText: {
                        ...form.featuresText,
                        [packLocale]: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 bg-paper text-ink text-xs rounded-control border border-line"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  القيود والشروط ({packLocale.toUpperCase()}) — سطر لكل قيد
                </label>
                <textarea
                  rows={3}
                  value={form.restrictionsText[packLocale]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      restrictionsText: {
                        ...form.restrictionsText,
                        [packLocale]: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 bg-paper text-ink text-xs rounded-control border border-line"
                />
              </div>
            </div>
          </div>
        </Card>

        <div className="flex justify-end gap-3 pt-4">
          <Link href="/admin/products">
            <Button variant="secondary" size="md">
              إلغاء
            </Button>
          </Link>
          <Button variant="primary" size="md" isLoading={loading} type="submit">
            <span>حفظ ونشر المنتج</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
