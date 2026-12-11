import { ogImage, ogSize } from "@/lib/og";
import { projects } from "@/content/site";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Evora Studio case study";
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export default function Image({ params }: { params: { slug: string } }) {
  const p = projects.find((x) => x.slug === params.slug);
  return ogImage(p?.name ?? "Concept work", "Concept · Case study");
}
