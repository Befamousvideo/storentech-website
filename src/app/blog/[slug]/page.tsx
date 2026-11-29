import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogArticle } from "@/components/blog/BlogArticle";
import { RelatedPosts } from "@/components/blog/RelatedPosts";
import { StructuredData } from "@/components/StructuredData";
import {
  blogJsonLdDate,
  blogPosts,
  getPost,
  postPath,
  postUrl,
} from "@/lib/blog";
import {
  blogPostJsonLdImage,
  blogPostOgImages,
  relatedPostsFor,
} from "@/lib/seo";
import { site } from "@/lib/site";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};

  const images = blogPostOgImages(post);

  return {
    title: { absolute: post.metaTitle },
    description: post.description,
    authors: [{ name: site.founder.name }],
    alternates: { canonical: postPath(post.slug) },
    openGraph: {
      type: "article",
      title: post.metaTitle,
      description: post.description,
      url: postPath(post.slug),
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: post.metaTitle,
      description: post.description,
      images,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const url = postUrl(post.slug);
  const published = blogJsonLdDate(post.datePublished);

  const articleLd = {
    "@context": "https://schema.org",
    "@type": ["BlogPosting", "Article"],
    headline: post.title,
    description: post.description,
    datePublished: published,
    dateModified: published,
    image: blogPostJsonLdImage(post),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    url,
    author: {
      "@type": "Person",
      name: site.founder.name,
    },
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: site.url,
    },
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: [".blog-lead"],
    },
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: post.faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <StructuredData data={articleLd} />
      <StructuredData data={faqLd} />
      <BlogArticle post={post} />
      <RelatedPosts posts={relatedPostsFor(post.slug)} />
    </>
  );
}
