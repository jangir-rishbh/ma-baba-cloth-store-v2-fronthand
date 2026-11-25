'use client';

import React, { useState } from 'react';
import { ChevronDown, RotateCcw, ShieldCheck } from 'lucide-react';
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
        className="flex w-full items-center justify-between py-4 text-left"
        aria-expanded={open}
      >
        <h3 className="text-sm font-bold uppercase tracking-wide text-gray-900">
          {title}
        </h3>
        <ChevronDown
          size={18}
          className={`text-gray-500 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      {open && <div className="pb-5">{children}</div>}
    </div>
  );
}

const FILTER_LABELS: Record<string, string> = {
  fabric: 'Fabric',
  pattern: 'Pattern',
  sleeve: 'Sleeve',
  neck: 'Neck',
  fit: 'Fit',
  occasion: 'Occasion',
  season: 'Season',
  colorFamily: 'Color Family',
};

export default function ProductInfoSections({ product }: ProductInfoSectionsProps) {
  const highlights = product.descriptionDetails?.highlights ?? [];
  const fullDescription = product.descriptionDetails?.fullDescription?.trim();
  const washCare = product.descriptionDetails?.washCare ?? [];
  const packageContents = product.descriptionDetails?.packageContents ?? [];
  const specs = product.descriptionDetails?.specifications ?? [];

  const filterRows = Object.entries(product.filters ?? {})
    .filter(([, value]) => value != null && String(value).trim() !== '')
    .map(([key, value]) => ({
      key: FILTER_LABELS[key] || key.charAt(0).toUpperCase() + key.slice(1),
      value: String(value),
    }));

  // Deduplicate and combine filter rows with product specifications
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

  const allSpecs = Array.from(specMap.entries()).map(([k, v]) => {
    const displayKey = FILTER_LABELS[k] || k.charAt(0).toUpperCase() + k.slice(1);
    return { key: displayKey, value: v };
  });
  const hasReturn =
    Boolean(product.policies?.returnPolicy) ||
    (Boolean(product.policies?.warrantyPeriod) &&
      product.policies?.warrantyPeriod !== 'No Warranty');

  const hasAny =
    highlights.length > 0 ||
    Boolean(fullDescription) ||
    allSpecs.length > 0 ||
    washCare.length > 0 ||
    packageContents.length > 0 ||
    hasReturn;

  if (!hasAny) return null;

  return (
    <section className="mt-10 border-t border-gray-200 pt-2">
      <h2 className="text-lg font-bold text-gray-900 mb-1">Product Information</h2>
      <p className="text-sm text-gray-500 mb-2">
        Details, specifications, and care instructions
      </p>

      {highlights.length > 0 && (
        <AccordionItem title="Key Highlights" defaultOpen>
          <ul className="space-y-2">
            {highlights.map((h, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-pink-500" />
                <span dangerouslySetInnerHTML={{ __html: h }} />
              </li>
            ))}
          </ul>
        </AccordionItem>
      )}

      {fullDescription && (
        <AccordionItem title="Product Details" defaultOpen={!highlights.length}>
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
        </AccordionItem>
      )}

      {allSpecs.length > 0 && (
        <AccordionItem title="Specifications">
          <table className="w-full text-sm">
            <tbody>
              {allSpecs.map((spec, i) => (
                <tr key={`${spec.key}-${i}`} className={i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                  <td className="py-2.5 px-3 font-semibold text-gray-700 w-2/5 align-top">
                    {spec.key}
                  </td>
                  <td className="py-2.5 px-3 text-gray-600">{spec.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </AccordionItem>
      )}

      {washCare.length > 0 && (
        <AccordionItem title="Wash Care">
          <ul className="space-y-1.5">
            {washCare.map((w, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                <span className="text-blue-500">•</span> {w}
              </li>
            ))}
          </ul>
        </AccordionItem>
      )}

      {packageContents.length > 0 && (
        <AccordionItem title="Package Contents">
          <ul className="space-y-1.5">
            {packageContents.map((p, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                <span className="text-green-600 font-bold">✓</span> {p}
              </li>
            ))}
          </ul>
        </AccordionItem>
      )}

      {hasReturn && (
        <AccordionItem title="Return & Warranty">
          <div className="space-y-2">
            {product.policies?.returnPolicy && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <RotateCcw size={16} className="text-pink-500 shrink-0" />
                <span>{product.policies.returnPolicy}</span>
              </div>
            )}
            {product.policies?.warrantyPeriod &&
              product.policies.warrantyPeriod !== 'No Warranty' && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <ShieldCheck size={16} className="text-green-500 shrink-0" />
                  <span>Warranty: {product.policies.warrantyPeriod}</span>
                </div>
              )}
          </div>
        </AccordionItem>
      )}
    </section>
  );
}
