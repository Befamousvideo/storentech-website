import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { DemoEnded } from "@/components/demo/DemoEnded";
import { PostcardDemo } from "@/components/demo/PostcardDemo";
import { ForPreviewArticle } from "@/components/ForPreviewArticle";
import { getDemoVoiceCredentials } from "@/lib/demo/credentials";
import {
  demoEndedTitle,
  demoPageDescription,
  demoPageTitle,
} from "@/lib/demo/copy";
import { demoPagePath, demoProspects } from "@/lib/demo/prospects";
import { resolveDemoProspect } from "@/lib/demo/resolve";
import {
  forPagePath,
  forPages,
  forPageTitle,
  getForPage,
} from "@/lib/for-pages";

type Props = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return [
    ...forPages.map((page) => ({ slug: page.slug })),
    ...demoProspects.map((page) => ({ slug: page.slug })),
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const demo = resolveDemoProspect(slug);
  if (demo.kind === "live") {
    const title = demoPageTitle(demo.prospect.company);
    const description = demoPageDescription(demo.prospect);
    return {
      title: { absolute: title },
      description,
      robots: { index: false, follow: false },
      alternates: { canonical: demoPagePath(demo.prospect.slug) },
      openGraph: {
        title,
        description,
        url: demoPagePath(demo.prospect.slug),
      },
      twitter: {
        card: "summary",
        title,
        description,
      },
    };
  }
  if (demo.kind === "ended") {
    const title = demoEndedTitle();
    return {
      title: { absolute: title },
      robots: { index: false, follow: false },
      alternates: { canonical: demoPagePath(demo.prospect.slug) },
    };
  }

  const page = getForPage(slug);
  if (!page) return {};

  const title = forPageTitle(page);

  return {
    title: { absolute: title },
    description: page.description,
    robots: {
      index: false,
      follow: false,
    },
    alternates: { canonical: forPagePath(page.slug) },
    openGraph: {
      title,
      description: page.description,
      url: forPagePath(page.slug),
    },
    twitter: {
      card: "summary",
      title,
      description: page.description,
    },
  };
}

export default async function ForSlugPage({ params }: Props) {
  await connection();
  const { slug } = await params;
  const demo = resolveDemoProspect(slug);
  if (demo.kind === "ended") {
    return <DemoEnded />;
  }
  if (demo.kind === "live") {
    const credentials = getDemoVoiceCredentials(demo.prospect.vertical);
    return <PostcardDemo prospect={demo.prospect} credentials={credentials} />;
  }

  const page = getForPage(slug);
  if (!page) notFound();

  return <ForPreviewArticle page={page} />;
}
