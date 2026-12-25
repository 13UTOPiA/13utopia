import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectPage } from "@/components/work/ProjectPage";
import { PROJECTS, storyOf } from "@/components/work-showcase/projects";
import { absoluteUrl, OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((item) => item.slug === slug);
  if (!project) return {};
  const title = `${project.title}: ${project.role.split(" / ").slice(0, 2).join(" and ")}`;
  const description = storyOf(project).need;
  const image = project.still ?? OG_IMAGE;
  const path = `/work/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: absoluteUrl(path),
      siteName: SITE_NAME,
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [{ url: image }],
    },
    twitter: { card: "summary_large_image", title: `${title} | ${SITE_NAME}`, description, images: [image] },
  };
}

export default async function WorkProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = PROJECTS.findIndex((item) => item.slug === slug);
  if (index < 0) notFound();
  const project = PROJECTS[index];
  const url = absoluteUrl(`/work/${slug}`);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#work`,
        name: project.title,
        url,
        description: project.description,
        keywords: project.role.split(" / ").join(", "),
        creator: { "@id": `${SITE_URL}/#organization` },
        about: { "@type": "Organization", name: project.client, description: project.about },
        inLanguage: "en",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Work", item: absoluteUrl("/work") },
          { "@type": "ListItem", position: 3, name: project.title, item: url },
        ],
      },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ProjectPage project={project} next={PROJECTS[(index + 1) % PROJECTS.length]} />
    </>
  );
}
