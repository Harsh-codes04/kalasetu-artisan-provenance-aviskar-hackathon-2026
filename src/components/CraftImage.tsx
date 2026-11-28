import React, { useState } from 'react';

interface CraftImageProps {
  src: string;
  alt: string;
  className?: string;
  category?: string;
}

// Crisp, lightweight inline SVG fallbacks for Indian GI Craft categories
export const getCraftSvgFallback = (category: string = '', alt: string = ''): string => {
  const cat = category.toLowerCase() + ' ' + alt.toLowerCase();

  // 1. Dokra / Metal Craft
  if (cat.includes('metal') || cat.includes('dokra') || cat.includes('bell') || cat.includes('sculpture')) {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%"><rect width="400" height="300" fill="%2310141D"/><circle cx="200" cy="150" r="100" fill="%23D97706" opacity="0.15"/><path d="M200 60 L230 110 L280 120 L240 160 L250 210 L200 180 L150 210 L160 160 L120 120 L170 110 Z" fill="none" stroke="%23F59E0B" stroke-width="4"/><circle cx="200" cy="140" r="30" fill="%23F59E0B" opacity="0.3"/><text x="200" y="250" font-family="sans-serif" font-size="14" font-weight="bold" fill="%23F59E0B" text-anchor="middle">BASTAR DOKRA BELL-METAL</text><text x="200" y="270" font-family="monospace" font-size="11" fill="%2394A3B8" text-anchor="middle">4,000-Yr Lost-Wax Cast Verified</text></svg>`;
  }

  // 2. Leather Craft / Kolhapuri
  if (cat.includes('leather') || cat.includes('chappal') || cat.includes('kolhapuri')) {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%"><rect width="400" height="300" fill="%2310141D"/><rect x="80" y="70" width="240" height="160" rx="30" fill="%2392400E" opacity="0.2" stroke="%23F59E0B" stroke-width="3"/><path d="M120 150 Q200 90 280 150" fill="none" stroke="%23F59E0B" stroke-width="4"/><path d="M140 180 Q200 120 260 180" fill="none" stroke="%23D97706" stroke-width="3"/><text x="200" y="250" font-family="sans-serif" font-size="14" font-weight="bold" fill="%23F59E0B" text-anchor="middle">KOLHAPURI VEGETABLE LEATHER</text><text x="200" y="270" font-family="monospace" font-size="11" fill="%2394A3B8" text-anchor="middle">Hand-Braided Cordage Authentic</text></svg>`;
  }

  // 3. Wood / Lacquerware / Channapatna
  if (cat.includes('wood') || cat.includes('lacquer') || cat.includes('chess') || cat.includes('toy')) {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%"><rect width="400" height="300" fill="%2310141D"/><rect x="150" y="70" width="100" height="120" rx="15" fill="%2310B981" opacity="0.2" stroke="%2310B981" stroke-width="3"/><circle cx="200" cy="110" r="25" fill="%23F59E0B" opacity="0.4"/><polygon points="200,60 170,100 230,100" fill="%23F59E0B"/><text x="200" y="250" font-family="sans-serif" font-size="14" font-weight="bold" fill="%2310B981" text-anchor="middle">CHANNAPATNA LACQUER WOOD</text><text x="200" y="270" font-family="monospace" font-size="11" fill="%2394A3B8" text-anchor="middle">Aale-Mara Organic Lathe Turnery</text></svg>`;
  }

  // 4. Handloom Silk / Saree / Textiles
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%"><rect width="400" height="300" fill="%2310141D"/><path d="M60 80 Q200 40 340 80 T60 180 Q200 140 340 180" fill="none" stroke="%23F59E0B" stroke-width="3" opacity="0.7"/><circle cx="200" cy="130" r="50" fill="%23D97706" opacity="0.2" stroke="%23F59E0B" stroke-width="2"/><text x="200" y="250" font-family="sans-serif" font-size="14" font-weight="bold" fill="%23F59E0B" text-anchor="middle">INDIAN HERITAGE HANDLOOM</text><text x="200" y="270" font-family="monospace" font-size="11" fill="%2394A3B8" text-anchor="middle">100% Pure Organic Weft & Warp</text></svg>`;
};

export const CraftImage: React.FC<CraftImageProps> = ({
  src,
  alt,
  className = '',
  category = '',
}) => {
  const [hasError, setHasError] = useState(false);
  const fallback = getCraftSvgFallback(category, alt);

  return (
    <img
      src={hasError ? fallback : src}
      alt={alt}
      onError={() => setHasError(true)}
      className={`${className} transition-opacity duration-300`}
      loading="lazy"
    />
  );
};
export default CraftImage;
