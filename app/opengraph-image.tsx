import { ogImage, ogSize } from "@/lib/og";
import { home } from "@/content/site";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Evora Studio";

export default function Image() {
  return ogImage(home.hero);
}
