import { ogImage, ogSize } from "@/lib/og";
import { services } from "@/content/site";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Evora Studio service";
export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  return ogImage(s?.name ?? "Services", `Service ${s?.number ?? ""} of 03`);
}
