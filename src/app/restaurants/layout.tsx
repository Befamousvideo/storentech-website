import { AdLandingLayout } from "@/components/AdLandingLayout";

export default function RestaurantsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdLandingLayout>{children}</AdLandingLayout>;
}
