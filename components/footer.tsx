import Image from "next/image";
import { Suspense } from "react";
import { getMenus, getOptions } from "@/lib/data";
import { FloatingButtons, FooterMenu } from "./footer-parts";
import { NewsletterForm } from "./newsletter";
import { SiteLogo } from "./site-logo";

export async function Footer() {
  const [options, menus] = await Promise.all([getOptions(), getMenus()]);
  const byLocation = (location: string) => menus.find((menu) => menu.locations.includes(location))?.items ?? [];
  const { newsletter_image_left: left, newsletter_image_right: right } = options;

  return (
    <footer>
      <section className="newsletter-section">
        <div className="newsletter-section__inner">
          <div className="newsletter-section__img newsletter-section__img--left">{left && <Image src={left.url} alt="" width={left.width} height={left.height} sizes="355px" />}</div>
          <div className="newsletter-section__content">
            <h2 className="h2">{options.newsletter_heading}</h2>
            <p className="section-intro">{options.newsletter_content}</p>
            <NewsletterForm />
          </div>
          <div className="newsletter-section__img newsletter-section__img--right">{right && <Image src={right.url} alt="" width={right.width} height={right.height} sizes="337px" />}</div>
        </div>
      </section>
      <div className="site-footer">
        <div className="wrap">
          <div className="site-footer__top">
            <SiteLogo logo={options.footer_logo || null} className="site-logo--footer" />
            <nav className="footer-nav" aria-label="Footer">
              <Suspense fallback={null}>
                <FooterMenu landing={byLocation("footer-1")} inner={byLocation("footer-2")} />
              </Suspense>
            </nav>
          </div>
          <p className="site-footer__copyright">{options.copyright}</p>
        </div>
      </div>
      <Suspense fallback={null}>
        <FloatingButtons />
      </Suspense>
    </footer>
  );
}
