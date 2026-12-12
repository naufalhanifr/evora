import { ogImage, ogSize } from "@/lib/og";
import { projects } from "@/content/site";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Evora Studio case study";
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return ogImage(p?.name ?? "Concept work", "Concept · Case study");
}
