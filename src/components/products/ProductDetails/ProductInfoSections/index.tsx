'use client';

import React, { useState } from 'react';
import { ChevronDown, RotateCcw, ShieldCheck, Globe, PackageCheck, Weight } from 'lucide-react';
import type { Product } from '@/types/product';

type ProductInfoSectionsProps = {
  product: Product;
};

type AccordionItemProps = {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
};

function AccordionItem({ title, defaultOpen = false, children }: AccordionItemProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-gray-200">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between py-4 text-left transition hover:opacity-80"
        aria-expanded={open}
      >
        <h3 className="text-base font-bold tracking-tight text-gray-900">
          {title}
        </h3>
        <ChevronDown
          size={18}
          className={`text-gray-500 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      {open && <div className="pb-6">{children}</div>}
    </div>
  );
}

const FILTER_LABELS: Record<string, string> = {
  fabric: 'Fabric',
  pattern: 'Pattern',
  sleeve: 'Sleeve Type',
  neck: 'Neck Type',
  fit: 'Fit',
  occasion: 'Occasion',
  season: 'Season',
  colorFamily: 'Color Family',
  soleMaterial: 'Sole Material',
  material: 'Material',
  closureType: 'Closure Type',
};

export default function ProductInfoSections({ product }: ProductInfoSectionsProps) {
  const highlights = product.descriptionDetails?.highlights ?? [];
  const fullDescription = product.descriptionDetails?.fullDescription?.trim();
  const washCare = product.descriptionDetails?.washCare ?? [];
  const packageContents = product.descriptionDetails?.packageContents ?? [];
  const specs = product.descriptionDetails?.specifications ?? [];

  // Filter rows mapped from product.filters
  const filterRows = Object.entries(product.filters ?? {})
    .filter(([, value]) => value != null && String(value).trim() !== '')
    .map(([key, value]) => ({
      key: FILTER_LABELS[key] || key.charAt(0).toUpperCase() + key.slice(1),
      value: String(value),
    }));

  // Combine & deduplicate specifications
  const specMap = new Map<string, string>();
  for (const r of filterRows) {
    if (r.key && r.value) specMap.set(r.key.toLowerCase(), r.value);
  }
  for (const s of specs) {
    if (s.key && s.value && !s.key.startsWith('_')) {
      const lower = s.key.toLowerCase();
      if (!specMap.has(lower)) {
        specMap.set(lower, s.value);
      }
    }
  }

  // Add Care Instruction to specifications grid if available
  if (washCare.length > 0 && !specMap.has('care instruction') && !specMap.has('wash care')) {
    specMap.set('care instruction', washCare[0]);
  }

  // Add Package Weight to specifications grid if available
  const weightDisplay =
    product.packageWeight ||
    product.descriptionDetails?.packageWeight ||
    (product.shipping?.weight ? `${Math.round(Number(product.shipping.weight) * 1000)}g` : null);

  if (weightDisplay && !specMap.has('package weight') && !specMap.has('weight')) {
    specMap.set('package weight', weightDisplay);
  }

  const allSpecs = Array.from(specMap.entries()).map(([k, v]) => {
    const displayKey = FILTER_LABELS[k] || k.charAt(0).toUpperCase() + k.slice(1);
    return { key: displayKey, value: v };
  });

  const countryOfOrigin =
    product.countryOfOrigin ||
    product.descriptionDetails?.countryOfOrigin ||
    'India';

  const hasMoreInfo =
    Boolean(countryOfOrigin) ||
    packageContents.length > 0 ||
    Boolean(product.policies?.returnPolicy) ||
    Boolean(product.policies?.warrantyPeriod);

  const hasAny =
    highlights.length > 0 ||
    Boolean(fullDescription) ||
    allSpecs.length > 0 ||
    hasMoreInfo;

  if (!hasAny) return null;

  return (
    <section className="mt-10 border-t border-gray-200 pt-2">
      <h2 className="text-xl font-black text-gray-900 mb-1">Product Information</h2>
      <p className="text-xs text-gray-500 mb-3 font-medium">
        Complete details, design specifications, and care guide
      </p>

      {/* Accordion 1: Product Details (Competitor Layout: Story + Bullets + 2-Column Minimalist Grid) */}
      <AccordionItem title="Product Details" defaultOpen>
        <div className="space-y-5">
          {/* Story / Full Description */}
          {fullDescription && (
            <div>
              {fullDescription.includes('<') && fullDescription.includes('>') ? (
                <div
                  className="text-gray-600 leading-relaxed text-sm prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: fullDescription }}
                />
              ) : (
                <p className="text-gray-600 leading-relaxed text-sm whitespace-pre-line">
                  {fullDescription}
                </p>
              )}
            </div>
          )}

          {/* Key Bullets / Highlights */}
          {highlights.length > 0 && (
            <div className="pt-1">
              <ul className="space-y-2">
                {highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-pink-500" />
                    <span dangerouslySetInnerHTML={{ __html: h }} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Minimalist 2-Column Specification Grid */}
          {allSpecs.length > 0 && (
            <div className="pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 border-t border-gray-100">
                {allSpecs.map((spec, i) => (
                  <div
                    key={`${spec.key}-${i}`}
                    className="py-3 border-b border-gray-100 flex flex-col justify-center"
                  >
                    <span className="text-xs text-gray-400 font-medium tracking-wide mb-0.5">
                      {spec.key}
                    </span>
                    <span className="text-sm font-semibold text-gray-900 leading-snug">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </AccordionItem>

      {/* Accordion 2: More Info (Country Of Origin, Net Quantity / Package Contents, Return & Warranty) */}
      {hasMoreInfo && (
        <AccordionItem title="More Info" defaultOpen={false}>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 border-t border-gray-100">
              {/* Country of Origin */}
              <div className="py-3 border-b border-gray-100 flex flex-col justify-center">
                <span className="text-xs text-gray-400 font-medium tracking-wide mb-0.5 flex items-center gap-1.5">
                  <Globe size={13} className="text-slate-400" /> Country Of Origin
                </span>
                <span className="text-sm font-semibold text-gray-900">
                  {countryOfOrigin}
                </span>
              </div>

              {/* Package Weight */}
              {weightDisplay && (
                <div className="py-3 border-b border-gray-100 flex flex-col justify-center">
                  <span className="text-xs text-gray-400 font-medium tracking-wide mb-0.5 flex items-center gap-1.5">
                    <Weight size={13} className="text-slate-400" /> Package Weight
                  </span>
                  <span className="text-sm font-semibold text-gray-900">
                    {weightDisplay}
                  </span>
                </div>
              )}

              {/* Package Contents */}
              {packageContents.length > 0 && (
                <div className="py-3 border-b border-gray-100 flex flex-col justify-center">
                  <span className="text-xs text-gray-400 font-medium tracking-wide mb-0.5 flex items-center gap-1.5">
                    <PackageCheck size={13} className="text-slate-400" /> Package Contents
                  </span>
                  <span className="text-sm font-semibold text-gray-900">
                    {packageContents.join(', ')}
                  </span>
                </div>
              )}

              {/* Return Policy */}
              {product.policies?.returnPolicy && (
                <div className="py-3 border-b border-gray-100 flex flex-col justify-center">
                  <span className="text-xs text-gray-400 font-medium tracking-wide mb-0.5 flex items-center gap-1.5">
                    <RotateCcw size={13} className="text-pink-500" /> Return & Exchange
                  </span>
                  <span className="text-sm font-semibold text-gray-900">
                    {product.policies.returnPolicy}
                  </span>
                </div>
              )}

              {/* Warranty */}
              {product.policies?.warrantyPeriod &&
                product.policies.warrantyPeriod !== 'No Warranty' && (
                  <div className="py-3 border-b border-gray-100 flex flex-col justify-center">
                    <span className="text-xs text-gray-400 font-medium tracking-wide mb-0.5 flex items-center gap-1.5">
                      <ShieldCheck size={13} className="text-emerald-500" /> Warranty
                    </span>
                    <span className="text-sm font-semibold text-gray-900">
                      {product.policies.warrantyPeriod}
                    </span>
                  </div>
                )}
            </div>

            {/* Additional Wash Care notes if multiple */}
            {washCare.length > 1 && (
              <div className="pt-2">
                <span className="text-xs text-gray-400 font-medium block mb-1.5">
                  Detailed Wash & Care Instructions:
                </span>
                <ul className="space-y-1 text-xs text-gray-600">
                  {washCare.map((w, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="text-slate-400">•</span>
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </AccordionItem>
      )}
    </section>
  );
}
