import data from '@/data/blogPosts.json';

export type BlogImage = { src: string; alt: string; width: number; height: number };

/** `html` strings hold only inline tags (a, strong, em, br) and come from our own data file. */
export type BlogBlock =
  | { type: 'h2' | 'h3' | 'p'; html: string }
  | { type: 'list' | 'olist'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] }
  | ({ type: 'image' } & BlogImage);

export type BlogPost = {
  slug: string;
  /** Root-level WordPress slug, still indexed by Google */
  legacySlug: string;
  title: string;
  description: string;
  date: string;
  minutes: number;
  cover: BlogImage;
  blocks: BlogBlock[];
};

/** Newest first. */
export const BLOG_POSTS = data as BlogPost[];

export function getPost(slug: string) {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export function getMorePosts(slug: string, count = 3) {
  const index = BLOG_POSTS.findIndex((post) => post.slug === slug);
  return Array.from({ length: count }, (_, i) => BLOG_POSTS[(index + 1 + i) % BLOG_POSTS.length]);
}

export function formatPostDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
