import { useState } from 'react';
import {
  Apple,
  Coffee,
  Croissant,
  HeartPulse,
  Milk,
  Package,
  Pill,
  Snowflake,
  Sparkles,
  Utensils,
} from 'lucide-react';

const CATEGORY_VISUALS = {
  'Dairy & Eggs': { icon: Milk, color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
  'Fruits & Vegetables': { icon: Apple, color: 'bg-lime-50 text-lime-600 border-lime-100' },
  Bakery: { icon: Croissant, color: 'bg-amber-50 text-amber-600 border-amber-100' },
  Beverages: { icon: Coffee, color: 'bg-teal-50 text-teal-600 border-teal-100' },
  'Meat & Seafood': { icon: Utensils, color: 'bg-rose-50 text-rose-600 border-rose-100' },
  'Snacks & Pantry': { icon: Package, color: 'bg-orange-50 text-orange-600 border-orange-100' },
  'Frozen Foods': { icon: Snowflake, color: 'bg-sky-50 text-sky-600 border-sky-100' },
  'Medicine & Health': { icon: Pill, color: 'bg-cyan-50 text-cyan-600 border-cyan-100' },
  'Personal Care': { icon: Sparkles, color: 'bg-violet-50 text-violet-600 border-violet-100' },
  Other: { icon: HeartPulse, color: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export default function ProductImage({ src, alt, category, size = 'md' }) {
  const [imgError, setImgError] = useState(false);

  const sizeMap = {
    sm: 'h-10 w-10 rounded-xl',
    md: 'h-12 w-12 rounded-xl',
    lg: 'h-16 w-16 rounded-2xl',
  };

  const iconSizeMap = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-7 w-7',
  };

  const visual = CATEGORY_VISUALS[category] || CATEGORY_VISUALS.Other;
  const FallbackIcon = visual.icon;

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={alt || 'Product'}
        onError={() => setImgError(true)}
        className={`${sizeMap[size] || sizeMap.md} shrink-0 border border-slate-200 bg-white object-cover`}
      />
    );
  }

  return (
    <div
      className={`${sizeMap[size] || sizeMap.md} ${visual.color} flex shrink-0 items-center justify-center border`}
      title={category || 'Product'}
    >
      <FallbackIcon className={iconSizeMap[size] || iconSizeMap.md} />
    </div>
  );
}
