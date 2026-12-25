import {
  LOGO_URL,
  NAP,
  PAGE_SEO,
  SITE_NAME,
  SITE_URL,
  SOCIAL,
  absoluteUrl,
} from '@/lib/seo';
import type { BlogPost } from '@/lib/blog';
import { servicesList } from '@/lib/constants';

const AREA_SERVED = [
  { '@type': 'City', name: 'Ahmedabad' },
  { '@type': 'State', name: 'Gujarat' },
  { '@type': 'Country', name: 'India' },
  { '@type': 'City', name: 'Toronto' },
  { '@type': 'State', name: 'Ontario' },
  { '@type': 'Country', name: 'Canada' },
];

const OPENING_HOURS = [
  {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    opens: '09:00',
    closes: '19:00',
  },
];

function postalAddresses() {
  return NAP.addresses.map((a) => ({
    '@type': 'PostalAddress',
    ...a,
  }));
}

export function organizationGraph() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'ProfessionalService'],
        '@id': `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: ['13 Utopia', '13UTOPIA'],
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: LOGO_URL,
          width: 1200,
          height: 630,
        },
        image: LOGO_URL,
        email: NAP.email,
        telephone: NAP.phoneIndiaE164,
        foundingDate: '2023-03',
        founder: { '@type': 'Person', name: 'Yash Gandhi' },
        foundingLocation: {
          '@type': 'Place',
          address: { '@type': 'PostalAddress', ...NAP.addresses[0] },
        },
        address: postalAddresses(),
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'sales',
            telephone: NAP.phoneIndiaE164,
            email: NAP.email,
            areaServed: 'IN',
            availableLanguage: ['English', 'Hindi', 'Gujarati'],
          },
          {
            '@type': 'ContactPoint',
            contactType: 'sales',
            telephone: NAP.phoneE164,
            email: NAP.email,
            areaServed: 'CA',
            availableLanguage: ['English'],
          },
        ],
        sameAs: [SOCIAL.facebook, SOCIAL.instagram, SOCIAL.linkedin, SOCIAL.behance].filter(Boolean),
        knowsAbout: [
          'Search engine optimization',
          'Digital marketing',
          'Web development',
          'CGI video production',
          'Online reputation management',
          'Email marketing',
        ],
        areaServed: AREA_SERVED,
      },
      {
        '@type': 'LocalBusiness',
        '@id': `${SITE_URL}/#ahmedabad`,
        name: `${SITE_NAME} Ahmedabad`,
        image: LOGO_URL,
        url: SITE_URL,
        telephone: NAP.phoneIndiaE164,
        email: NAP.email,
        priceRange: '$$',
        address: { '@type': 'PostalAddress', ...NAP.addresses[0] },
        geo: { '@type': 'GeoCoordinates', latitude: 23.0146, longitude: 72.5306 },
        openingHoursSpecification: OPENING_HOURS,
        parentOrganization: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'LocalBusiness',
        '@id': `${SITE_URL}/#toronto`,
        name: `${SITE_NAME} Toronto`,
        image: LOGO_URL,
        url: SITE_URL,
        telephone: NAP.phoneE164,
        email: NAP.email,
        priceRange: '$$',
        address: { '@type': 'PostalAddress', ...NAP.addresses[1] },
        geo: { '@type': 'GeoCoordinates', latitude: 43.7915, longitude: -79.2427 },
        openingHoursSpecification: OPENING_HOURS,
        parentOrganization: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description: PAGE_SEO['/'].description,
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: 'en',
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE_URL}/#services`,
        name: '13 UTOPiA services',
        itemListElement: servicesList.map((s, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'Service',
            name: s.name,
            description: s.desc,
            url: absoluteUrl(s.href),
            provider: { '@id': `${SITE_URL}/#organization` },
            areaServed: AREA_SERVED,
          },
        })),
      },
    ],
  };
}

export function servicePageGraph(path: string) {
  const page = PAGE_SEO[path];
  if (!page) return null;
  const service = servicesList.find((s) => s.href === path);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${absoluteUrl(path)}#service`,
        name: service?.name || page.title,
        description: page.description,
        url: absoluteUrl(path),
        provider: { '@id': `${SITE_URL}/#organization` },
        areaServed: AREA_SERVED,
        brand: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: SITE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: service?.name || page.title,
            item: absoluteUrl(path),
          },
        ],
      },
      ...(page.answer
        ? [
            {
              '@type': 'WebPage',
              '@id': `${absoluteUrl(path)}#webpage`,
              url: absoluteUrl(path),
              name: page.title,
              description: page.description,
              isPartOf: { '@id': `${SITE_URL}/#website` },
              about: { '@id': `${absoluteUrl(path)}#service` },
              mainEntity: {
                '@type': 'Thing',
                name: service?.name || page.title,
                description: page.answer,
              },
            },
          ]
        : []),
    ],
  };
}

export function breadcrumbGraph(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function blogPostGraph(post: BlogPost) {
  const url = absoluteUrl(`/blog/${post.slug}`);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        mainEntityOfPage: url,
        headline: post.title,
        description: post.description,
        image: absoluteUrl(post.cover.src),
        datePublished: post.date,
        author: { '@id': `${SITE_URL}/#organization` },
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: 'en',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: absoluteUrl('/blog') },
          { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
      },
    ],
  };
}
