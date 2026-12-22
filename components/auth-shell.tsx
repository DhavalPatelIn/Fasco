import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { getOptions } from "@/lib/data";
import { SiteLogo } from "./site-logo";

type Props = { title: ReactNode; photo?: "signin" | "signup"; center?: boolean; children: ReactNode };

/** The photo beside the form. `children` read the address, so they stream in behind the title. */
export async function AuthShell({ title, photo = "signin", center, children }: Props) {
  const options = await getOptions();
  const image = photo === "signup" ? options.account_image_signup : options.account_image_signin;
  const terms = options.account_terms_link;
  return (
    <main className={`auth-layout auth-layout--${photo}`}>
      <div className="auth-layout__media">{image && <Image src={image.url} alt="" width={image.width} height={image.height} sizes="50vw" className="auth-layout__img" loading="eager" />}</div>
      <div className="auth-layout__panel">
        <div className="auth-layout__logo">
          <SiteLogo logo={options.header_logo || null} />
        </div>
        <div className={`auth-layout__body ${center ? "auth-layout__body--center" : ""}`}>
          <h1 className="auth-title">{title}</h1>
          <Suspense fallback={<div className="skeleton mt-10 h-72" />}>{children}</Suspense>
        </div>
        {/* A link to the home page means no terms page is chosen in WordPress yet. */}
        {terms?.url && terms.url !== "/" && (
          <p className="auth-layout__terms">
            <Link href={terms.url}>{terms.title}</Link>
          </p>
        )}
      </div>
    </main>
  );
}
