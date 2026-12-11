import { ogImage, ogSize } from "@/lib/og";
import { services } from "@/content/site";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Evora Studio service";
export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));

export default function Image({ params }: { params: { slug: string } }) {
  const s = services.find((x) => x.slug === params.slug);
  return ogImage(s?.name ?? "Services", `Service ${s?.number ?? ""} of 03`);
}
