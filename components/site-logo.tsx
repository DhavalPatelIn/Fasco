import Image from "next/image";
import Link from "next/link";
import { SITE_NAME } from "@/lib/config";
import type { WpImage } from "@/lib/types";

export function SiteLogo({ logo, className = "" }: { logo: WpImage | null; className?: string }) {
  return (
    <Link href="/" prefetch className={`site-logo ${className}`} aria-label={`${SITE_NAME}, home`}>
      {logo ? <Image src={logo.url} alt="" width={logo.width} height={logo.height} loading="eager" /> : <span className="site-logo__text">{SITE_NAME}</span>}
    </Link>
  );
}
