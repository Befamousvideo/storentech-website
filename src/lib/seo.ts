import type { BlogPost } from "@/lib/blog";
import { blogPosts } from "@/lib/blog";
import {
  CONTRACTORS_CANONICAL_URL,
  contractorsPage,
} from "@/lib/contractors-page";
import { HOME_JSON_LD_DESCRIPTION } from "@/lib/home";
import { site } from "@/lib/site";

/** Existing generated Open Graph image (`src/app/opengraph-image.tsx`). */
export const SITE_FALLBACK_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "StorenTech AI",
  type: "image/png",
} as const;

export const RELATED_POST_COUNT = 3;

export function siteFallbackOgImages() {
  return [
    {
      url: SITE_FALLBACK_OG_IMAGE.url,
      width: SITE_FALLBACK_OG_IMAGE.width,
      height: SITE_FALLBACK_OG_IMAGE.height,
      alt: SITE_FALLBACK_OG_IMAGE.alt,
      type: SITE_FALLBACK_OG_IMAGE.type,
    },
  ];
}

export function blogPostOgImages(post: BlogPost) {
  if (post.ogImage) {
    return [
      {
        url: post.ogImage.src,
        width: post.ogImage.width,
        height: post.ogImage.height,
        alt: post.ogImage.alt,
        type: post.ogImage.type,
      },
    ];
  }

  if (post.hero?.webp && post.hero.avif) {
    return [
      {
        url: post.hero.webp,
        width: post.hero.width,
        height: post.hero.height,
        alt: post.hero.alt,
        type: "image/webp",
      },
      {
        url: post.hero.avif,
        width: post.hero.width,
        height: post.hero.height,
        alt: post.hero.alt,
        type: "image/avif",
      },
    ];
  }

  if (post.hero?.png) {
    return [
      {
        url: post.hero.png,
        width: post.hero.width,
        height: post.hero.height,
        alt: post.hero.alt,
        type: "image/png",
      },
    ];
  }

  return siteFallbackOgImages();
}

export function blogPostJsonLdImage(post: BlogPost) {
  if (post.hero) {
    return {
      "@type": "ImageObject" as const,
      url: `${site.url}${post.hero.webp ?? post.hero.png ?? post.hero.avif}`,
      width: post.hero.width,
      height: post.hero.height,
    };
  }

  if (post.ogImage) {
    return {
      "@type": "ImageObject" as const,
      url: `${site.url}${post.ogImage.src}`,
      width: post.ogImage.width,
      height: post.ogImage.height,
    };
  }

  return {
    "@type": "ImageObject" as const,
    url: `${site.url}${SITE_FALLBACK_OG_IMAGE.url}`,
    width: SITE_FALLBACK_OG_IMAGE.width,
    height: SITE_FALLBACK_OG_IMAGE.height,
  };
}

/**
 * Next 2–3 live posts after `slug` in the published list, wrapping, never
 * self or duplicates. Uses only existing catalog titles and slugs.
 */
export function relatedPostsFor(slug: string, count = RELATED_POST_COUNT) {
  const index = blogPosts.findIndex((post) => post.slug === slug);
  if (index < 0) return [];

  const related: BlogPost[] = [];
  for (let step = 1; step < blogPosts.length && related.length < count; step += 1) {
    const candidate = blogPosts[(index + step) % blogPosts.length];
    if (!candidate || candidate.slug === slug) continue;
    if (related.some((post) => post.slug === candidate.slug)) continue;
    related.push(candidate);
  }
  return related;
}

export function organizationLd(overrides?: { description?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: site.url,
    logo: `${site.url}${site.brand.mark}`,
    image: `${site.url}${SITE_FALLBACK_OG_IMAGE.url}`,
    description: overrides?.description ?? site.description,
  };
}

export function professionalServiceLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: site.name,
    url: site.url,
    description: HOME_JSON_LD_DESCRIPTION,
    areaServed: "Orange County, California",
    foundingDate: "2023",
    sameAs: ["https://www.linkedin.com/company/storentechai"],
  };
}

export function breadcrumbListLd(
  items: readonly { name: string; url: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function contractorsServiceLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "AI Phone Agent for SoCal Contractors",
    description: contractorsPage.metaDescription,
    url: CONTRACTORS_CANONICAL_URL,
    provider: {
      "@type": "Organization",
      name: site.name,
      url: site.url,
    },
    areaServed: {
      "@type": "AdministrativeArea",
      name: "Orange County",
    },
  };
}

export function contractorsBreadcrumbLd() {
  return breadcrumbListLd([
    { name: "Home", url: site.url },
    { name: "Contractors", url: CONTRACTORS_CANONICAL_URL },
  ]);
}
