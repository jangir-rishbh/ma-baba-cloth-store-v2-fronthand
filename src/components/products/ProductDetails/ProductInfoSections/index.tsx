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
        className="flex w-full items-center justify-between py-4 text-left group"
        aria-expanded={open}
      >
        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900 group-hover:text-amber-800 transition-colors">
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
  sleeve: 'Sleeve Type',
  neck: 'Neck Type',
  fit: 'Fit',
  occasion: 'Occasion',
  season: 'Season',
};

function isExcludedSpecKey(key: string): boolean {
  if (!key) return false;
  const normalized = key.toLowerCase().replace(/[^a-z0-9]/g, '');
  return (
    normalized.includes('color') ||
    normalized.includes('colour') ||
    normalized.includes('silhouette') ||
    normalized.includes('silouette')
  );
}

export default function ProductInfoSections({ product }: ProductInfoSectionsProps) {
  const highlights = product.descriptionDetails?.highlights ?? [];
  const fullDescription = (
    product.descriptionDetails?.fullDescription ||
    product.descriptionDetails?.full_description ||
    product.fullDescription ||
    (product as { description?: string })?.description ||
    ''
  ).trim();
  const washCare =
    product.descriptionDetails?.washCare ??
    product.descriptionDetails?.wash_care ??
    [];
  const packageContents =
    product.descriptionDetails?.packageContents ??
    product.descriptionDetails?.package_contents ??
    [];
  const specs = product.descriptionDetails?.specifications ?? [];

  // Filter rows from product.filters (excluding color, colour, silhouette)
  const filterRows = Object.entries(product.filters ?? {})
    .filter(([key, value]) => {
      if (value == null || String(value).trim() === '' || String(value).toLowerCase() === 'none') {
        return false;
      }
      return !isExcludedSpecKey(key);
    })
    .map(([key, value]) => ({
      key: FILTER_LABELS[key] || key.charAt(0).toUpperCase() + key.slice(1),
      value: String(value),
    }));

  // Deduplicate and combine filter rows with product specifications (excluding color, colour, silhouette)
  const specMap = new Map<string, string>();
  for (const r of filterRows) {
    if (r.key && r.value && !isExcludedSpecKey(r.key)) {
      specMap.set(r.key.toLowerCase(), r.value);
    }
  }
  for (const s of specs) {
    if (s.key && s.value && !s.key.startsWith('_')) {
      if (isExcludedSpecKey(s.key)) continue;
      const lower = s.key.toLowerCase();
      if (!specMap.has(lower)) {
        specMap.set(lower, s.value);
      }
    }
  }

  const allSpecs = Array.from(specMap.entries())
    .filter(([k]) => !isExcludedSpecKey(k))
    .map(([k, v]) => {
      const displayKey = FILTER_LABELS[k] || k.charAt(0).toUpperCase() + k.slice(1);
      return { key: displayKey, value: v };
    });

  // Country of Origin and Package Weight for More Information
  const countryOfOrigin =
    product.descriptionDetails?.countryOfOrigin ||
    product.descriptionDetails?.country_of_origin ||
    product.countryOfOrigin ||
    'India';

  const rawWeight =
    product.descriptionDetails?.packageWeight ||
    product.packageWeight ||
    (product.shipping?.weight ? `${product.shipping.weight} g` : '300 g');
  const packageWeight = String(rawWeight).toLowerCase().includes('g')
    ? String(rawWeight)
    : `${rawWeight} g`;

  const moreInfoRows = [
    { key: 'Country of Origin', value: countryOfOrigin },
    { key: 'Package Weight', value: packageWeight },
  ];

  const hasReturn =
    Boolean(product.policies?.returnPolicy) ||
    (Boolean(product.policies?.warrantyPeriod) &&
      product.policies?.warrantyPeriod !== 'No Warranty');

  const hasAny =
    Boolean(fullDescription) ||
    highlights.length > 0 ||
    allSpecs.length > 0 ||
    washCare.length > 0 ||
    packageContents.length > 0 ||
    moreInfoRows.length > 0 ||
    hasReturn;

  if (!hasAny) return null;

  return (
    <section className="mt-10 border-t border-gray-200 pt-6">
      {/* Section Header */}
      <div className="mb-4">
        <h2 className="text-xl font-bold text-gray-900 tracking-tight">Product Information</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          Details, specifications and care instructions
        </p>
      </div>

      {/* 01. Product Details */}
      {fullDescription && (
        <AccordionItem title="Product Details" defaultOpen>
          {fullDescription.includes('<') && fullDescription.includes('>') ? (
            <div
              className="text-gray-700 leading-relaxed text-sm prose prose-sm max-w-none font-normal"
              dangerouslySetInnerHTML={{ __html: fullDescription }}
            />
          ) : (
            <p className="text-gray-700 leading-relaxed text-sm whitespace-pre-line font-normal">
              {fullDescription}
            </p>
          )}
        </AccordionItem>
      )}

      {/* 02. Key Highlights */}
      {highlights.length > 0 && (
        <AccordionItem title="Key Highlights" defaultOpen={!fullDescription}>
          <ul className="space-y-2">
            {highlights.map((h, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                <span className="text-gray-400 font-bold select-none">•</span>
                <span dangerouslySetInnerHTML={{ __html: h }} />
              </li>
            ))}
          </ul>
        </AccordionItem>
      )}

      {/* 03. Specifications (Clean Table with Detail | Information headers) */}
      {allSpecs.length > 0 && (
        <AccordionItem title="Specifications">
          <div className="overflow-hidden rounded-lg border border-gray-200">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-700">
                  <th scope="col" className="py-3 px-4 w-2/5">
                    Detail
                  </th>
                  <th scope="col" className="py-3 px-4 w-3/5">
                    Information
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {allSpecs.map((spec, i) => (
                  <tr key={`${spec.key}-${i}`} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/60'}>
                    <td className="py-2.5 px-4 font-semibold text-gray-700 align-top">
                      {spec.key}
                    </td>
                    <td className="py-2.5 px-4 text-gray-900 font-medium">
                      {spec.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AccordionItem>
      )}

      {/* 04. Wash Care */}
      {washCare.length > 0 && (
        <AccordionItem title="Wash Care">
          <ul className="space-y-2">
            {washCare.map((w, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                <span className="text-gray-400 font-bold select-none">•</span>
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </AccordionItem>
      )}

      {/* 05. Package Contents */}
      {packageContents.length > 0 && (
        <AccordionItem title="Package Contents">
          <ul className="space-y-2">
            {packageContents.map((p, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                <span className="text-gray-400 font-bold select-none">•</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </AccordionItem>
      )}

      {/* 06. More Information (Table with Detail | Information headers) */}
      {moreInfoRows.length > 0 && (
        <AccordionItem title="More Information">
          <div className="overflow-hidden rounded-lg border border-gray-200">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-700">
                  <th scope="col" className="py-3 px-4 w-2/5">
                    Detail
                  </th>
                  <th scope="col" className="py-3 px-4 w-3/5">
                    Information
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {moreInfoRows.map((row, i) => (
                  <tr key={`${row.key}-${i}`} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/60'}>
                    <td className="py-2.5 px-4 font-semibold text-gray-700 align-top">
                      {row.key}
                    </td>
                    <td className="py-2.5 px-4 text-gray-900 font-medium">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AccordionItem>
      )}

      {/* 07. Return & Warranty (Policies) */}
      {hasReturn && (
        <AccordionItem title="Return & Warranty">
          <div className="space-y-2.5">
            {product.policies?.returnPolicy && (
              <div className="flex items-center gap-2.5 text-sm text-gray-700">
                <RotateCcw size={16} className="text-amber-700 shrink-0" />
                <span>{product.policies.returnPolicy}</span>
              </div>
            )}
            {product.policies?.warrantyPeriod &&
              product.policies.warrantyPeriod !== 'No Warranty' && (
                <div className="flex items-center gap-2.5 text-sm text-gray-700">
                  <ShieldCheck size={16} className="text-green-600 shrink-0" />
                  <span>Warranty: {product.policies.warrantyPeriod}</span>
                </div>
              )}
          </div>
        </AccordionItem>
      )}
    </section>
  );
}
