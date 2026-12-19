import { formatPostDate, getMorePosts, type BlogBlock, type BlogImage, type BlogPost } from '@/lib/blog';

function esc(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function image(img: BlogImage, loading: 'eager' | 'lazy') {
  return `<img src="${encodeURI(img.src)}" alt="${esc(img.alt)}" width="${img.width}" height="${img.height}" loading="${loading}" decoding="async">`;
}

function block(b: BlogBlock): string {
  switch (b.type) {
    case 'h2':
    case 'h3':
    case 'p':
      return `<${b.type}>${b.html}</${b.type}>`;
    case 'list':
      return `<ul>${b.items.map((item) => `<li>${item}</li>`).join('')}</ul>`;
    case 'olist':
      return `<ol>${b.items.map((item) => `<li>${item}</li>`).join('')}</ol>`;
    case 'image':
      return `<figure>${image(b, 'lazy')}</figure>`;
    case 'table':
      return `<div class="u-article-table" role="region" aria-label="Comparison table" tabindex="0"><table><thead><tr>${b.head
        .map((cell) => `<th scope="col">${cell}</th>`)
        .join('')}</tr></thead><tbody>${b.rows
        .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`)
        .join('')}</tbody></table></div>`;
  }
}

export function articleHtml(post: BlogPost) {
  const more = getMorePosts(post.slug)
    .map(
      (p) =>
        `<li><a href="/blog/${p.slug}">${image({ ...p.cover, alt: '' }, 'lazy')}<span>${esc(p.title)}</span></a></li>`
    )
    .join('');

  return `<article class="u-article">
<a class="u-article-back" href="/blog">&larr; All articles</a>
<h1>${esc(post.title)}</h1>
<p class="u-article-meta"><time datetime="${post.date}">${formatPostDate(post.date)}</time> &middot; ${post.minutes} min read</p>
<figure class="u-article-cover">${image(post.cover, 'eager')}</figure>
<div class="u-article-body">${post.blocks.map(block).join('\n')}</div>
<aside class="u-article-cta"><h2>Want results like these?</h2><p>Tell us about your business and we will suggest the right next step.</p><a href="/contact-us">Get a free consultation</a></aside>
<section class="u-article-more"><h2>More articles</h2><ul>${more}</ul></section>
</article>`;
}
