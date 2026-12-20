import { Helmet } from "@live/helmet-compat";

import { BRAND, publicBrandText } from "@live/lib/brand";

const SITE_URL = BRAND.website;

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  canonical?: string;
  schema?: Record<string, unknown> | Record<string, unknown>[];
  noindex?: boolean;
}

const SEO = ({
  title = BRAND.title,
  description = BRAND.description,
  keywords = "QR menu, digital menu, restaurant QR, menu generator, restaurant SaaS, QR ordering, contactless menu",
  image,
  canonical,
  schema,
  noindex = false,
}: SEOProps) => {
  const path = typeof window !== "undefined" ? window.location.pathname : "/";
  const url = canonical ? (canonical.startsWith("http") ? canonical : `${SITE_URL}${canonical}`) : `${SITE_URL}${path}`;
  const imageUrl = image?.startsWith("https://") ? image : undefined;
  const schemas = schema ? (Array.isArray(schema) ? schema : [schema]) : [];

  return (
    <Helmet>
      <title>{publicBrandText(title)}</title>
      <meta name="description" content={publicBrandText(description)} />
      <meta name="keywords" content={keywords} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      <link rel="canonical" href={url} />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={BRAND.name} />
      <meta property="og:title" content={publicBrandText(title)} />
      <meta property="og:description" content={publicBrandText(description)} />
      <meta property="og:url" content={url} />
      {imageUrl && <meta property="og:image" content={imageUrl} />}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={publicBrandText(title)} />
      <meta name="twitter:description" content={publicBrandText(description)} />
      {imageUrl && <meta name="twitter:image" content={imageUrl} />}

      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json">{JSON.stringify(s)}</script>
      ))}
    </Helmet>
  );
};

export default SEO;
