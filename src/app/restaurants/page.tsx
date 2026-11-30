import type { Metadata } from "next";
import { RestaurantsLanding } from "@/components/restaurants/RestaurantsLanding";
import {
  RESTAURANTS_CANONICAL_PATH,
  RESTAURANTS_COPY,
} from "@/lib/restaurants-copy";
import { siteFallbackOgImages } from "@/lib/seo";

const ogImages = siteFallbackOgImages();

export const metadata: Metadata = {
  title: { absolute: RESTAURANTS_COPY.meta.title },
  description: RESTAURANTS_COPY.meta.description,
  robots: { index: true, follow: true },
  alternates: { canonical: RESTAURANTS_CANONICAL_PATH },
  openGraph: {
    title: RESTAURANTS_COPY.meta.title,
    description: RESTAURANTS_COPY.meta.description,
    url: RESTAURANTS_CANONICAL_PATH,
    images: ogImages,
  },
  twitter: {
    card: "summary",
    title: RESTAURANTS_COPY.meta.title,
    description: RESTAURANTS_COPY.meta.description,
  },
};

export default function RestaurantsPage() {
  return <RestaurantsLanding />;
}
