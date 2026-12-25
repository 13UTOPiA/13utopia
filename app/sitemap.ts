import type { MetadataRoute } from 'next';
import { BLOG_POSTS } from '@/lib/blog';
import { PAGE_SEO, SITE_URL } from '@/lib/seo';
import { PROJECTS } from '@/components/work-showcase/projects';

const priorities: Record<string, number> = {
  '/': 1,
  '/search-engine-optimization': 0.9,
  '/digital-marketing': 0.9,
  '/web-development': 0.85,
  '/cgi-videos': 0.8,
  '/online-reputation-management': 0.8,
  '/email-marketing': 0.8,
  '/about-us': 0.75,
  '/work': 0.8,
  '/blog': 0.7,
  '/contact-us': 0.85,
  '/privacy-policy': 0.3,
  '/terms-and-condition': 0.3,
  '/refund-and-return': 0.3,
};

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const pages: MetadataRoute.Sitemap = Object.values(PAGE_SEO)
    // /portfolio now redirects to /work
    .filter((page) => page.path !== '/portfolio')
    .map((page) => {
    const isHome = page.path === '/';
    const isLegal =
      page.path.includes('policy') ||
      page.path.includes('terms') ||
      page.path.includes('refund');

    return {
      url: isHome ? SITE_URL : `${SITE_URL}${page.path}`,
      lastModified,
      changeFrequency: isHome ? 'weekly' : isLegal ? 'yearly' : 'monthly',
      priority: priorities[page.path] ?? 0.6,
    };
  });

  const posts: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: post.date,
    changeFrequency: 'yearly',
    priority: 0.6,
  }));

  const work: MetadataRoute.Sitemap = PROJECTS.map((project) => ({
    url: `${SITE_URL}/work/${project.slug}`,
    lastModified,
    changeFrequency: 'yearly',
    priority: 0.6,
  }));

  return [...pages, ...work, ...posts];
}
