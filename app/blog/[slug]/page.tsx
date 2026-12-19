import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BlogArticle from '@/components/blog/BlogArticle';
import { BLOG_POSTS, getPost } from '@/lib/blog';
import { articleHtml } from '@/lib/blogHtml';
import { blogPostGraph } from '@/lib/schema';
import { SITE_NAME, absoluteUrl } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return BLOG_POSTS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const path = `/blog/${post.slug}`;
  const images = [{ url: post.cover.src, width: post.cover.width, height: post.cover.height, alt: post.title }];

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: path },
    openGraph: {
      type: 'article',
      locale: 'en_US',
      url: absoluteUrl(path),
      siteName: SITE_NAME,
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: [post.cover.src],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostGraph(post)).replace(/</g, '\\u003c') }}
      />
      <BlogArticle html={articleHtml(post)} />
    </>
  );
}
