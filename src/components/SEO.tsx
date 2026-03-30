import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  product?: {
    name: string;
    price_cents: number;
    stock: number;
    image_url: string;
    id: string;
  };
}

export const SEO: React.FC<SEOProps> = ({ title, description, product }) => {
  const siteName = "Venture Architect";
  const location = "Global";
  
  // Default values for the store
  const defaultTitle = `${siteName} | Global Venture Deployment 🚀`;
  const defaultDescription = `Deploy your tech empire globally with ${siteName}. Enterprise-grade logistics and zero-latency delivery.`;

  const finalTitle = product 
    ? `${product.name} Global Deployment | ${siteName}`
    : (title || defaultTitle);

  const finalDescription = product
    ? `Deploy ${product.name} for only $${(product.price_cents / 100).toFixed(2)} USD globally. Zero-latency delivery guaranteed.`
    : (description || defaultDescription);

  // JSON-LD Schema
  const schema = product ? {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": product.name,
    "image": product.image_url,
    "description": finalDescription,
    "sku": product.id,
    "offers": {
      "@type": "Offer",
      "url": window.location.href,
      "priceCurrency": "USD",
      "price": (product.price_cents / 100).toFixed(2),
      "availability": product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      "areaServed": location,
      "seller": {
        "@type": "Organization",
        "name": siteName,
      }
    }
  } : {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": siteName,
    "image": "https://picsum.photos/seed/store/800/600",
    "description": defaultDescription,
    "url": window.location.href
  };

  return (
    <Helmet>
      <title>{finalTitle}</title>
      <meta name="description" content={finalDescription} />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content={product ? "product" : "website"} />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDescription} />
      <meta property="og:image" content={product?.image_url || "https://picsum.photos/seed/store/800/600"} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDescription} />

      {/* Schema.org JSON-LD */}
      <script type="application/ld+json">
        {JSON.stringify(schema)}
      </script>
    </Helmet>
  );
};
