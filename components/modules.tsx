import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { colorPhotos } from "@/lib/color-photos";
import { getOptions, getProducts, getTestimonials } from "@/lib/data";
import type { Module, Product, Term, WpImage, WpLink } from "@/lib/types";
import { Countdown } from "./countdown";
import { Stars } from "./icons";
import { ProductCards, ProductGridBlock } from "./product-card";
import { DealSlider, FeaturedSlider, TestimonialSlider } from "./sliders";
import { Tabs } from "./tabs";

/** Renders the page sections built in WordPress, in their order. */
export function Modules({ modules }: { modules: Module[] | false | undefined }) {
  // Only one product grid may animate into the product page.
  const morphIndex = (modules || []).findIndex((module) => module.acf_fc_layout.startsWith("product_"));
  return (modules || []).map((module, index) => {
    const Section = SECTIONS[module.acf_fc_layout];
    return Section ? <Section key={index} module={module} morph={index === morphIndex} /> : null;
  });
}

type SectionProps = { module: Module; morph: boolean };

const SECTIONS: Record<string, (props: SectionProps) => ReactNode | Promise<ReactNode>> = {
  hero_collage_module: Hero,
  logo_strip_module: Logos,
  deal_module: Deals,
  product_tabs_module: ProductTabs,
  product_grid_module: Products,
  featured_product_slider_module: Featured,
  features_module: Features,
  gallery_module: Gallery,
  testimonials_module: Testimonials,
  packages_module: Packages,
};

/** The section's anchor and the "Space above" an editor can set. */
function settings(module: Module): { id?: string; style?: CSSProperties; "data-space-above"?: string } {
  const space = String(module.space_above ?? "");
  return { id: module.section_id || undefined, ...(/^\d+$/.test(space) ? { "data-space-above": space, style: { "--space-above": space } } : {}) };
}

function CtaLink({ link, className = "btn" }: { link?: WpLink | "" | null; className?: string }) {
  if (!link || !link.url) return null;
  return (
    <Link href={link.url} prefetch={link.url.startsWith("/")} className={className}>
      {link.title}
    </Link>
  );
}

function Html({ html, className = "" }: { html?: string; className?: string }) {
  return html ? <div className={className} dangerouslySetInnerHTML={{ __html: html }} /> : null;
}

function Photo({ image, sizes, className, lead }: { image?: WpImage | false | null; sizes: string; className: string; lead?: boolean }) {
  if (!image) return null;
  return <Image src={image.url} alt={image.alt} width={image.width} height={image.height} sizes={sizes} className={className} loading={lead ? "eager" : "lazy"} fetchPriority={lead ? "high" : "auto"} />;
}

function Hero({ module }: SectionProps) {
  return (
    <section {...settings(module)} className="hero-collage-section">
      <div className="wrap hero-collage">
        <div className="hero-collage__side hero-collage__side--left">
          <Photo image={module.image_left} sizes="(min-width: 64rem) 392px, 50vw" className="hero-collage__side-img" lead />
        </div>
        <div className="hero-collage__center">
          <div className="hero-collage__band hero-collage__band--top">
            <Photo image={module.image_top} sizes="(min-width: 64rem) 426px, 100vw" className="hero-collage__band-img" lead />
          </div>
          <div className="hero-collage__text">
            <h1 className="hero-collage__title">
              <span className="hero-collage__title-main">{module.heading} </span>
              <span className="hero-collage__title-outline">{module.outline_heading}</span>
            </h1>
            <p className="hero-collage__sub">{module.subheading}</p>
            <CtaLink link={module.button} className="btn btn--upper" />
          </div>
          <div className="hero-collage__band hero-collage__band--bottom">
            <Photo image={module.image_bottom} sizes="(min-width: 64rem) 426px, 100vw" className="hero-collage__band-img" lead />
          </div>
        </div>
        <div className="hero-collage__side hero-collage__side--right">
          <Photo image={module.image_right} sizes="(min-width: 64rem) 249px, 32vw" className="hero-collage__side-img" lead />
        </div>
      </div>
    </section>
  );
}

function Logos({ module }: SectionProps) {
  const logos: { logo: WpImage | false; link: WpLink | "" }[] = module.logos || [];
  return (
    <section {...settings(module)} className="logo-strip-section">
      <ul className="wrap logo-strip" aria-label={module.list_label}>
        {logos.map(({ logo, link }, index) => {
          if (!logo) return null;
          // The files are twice the size they are shown at, and no logo is taller than 28px.
          const width = Math.round(Math.min(196, logo.width > 294 ? logo.width / 2 : logo.width, (28 * logo.width) / logo.height));
          const image = <Image src={logo.url} alt={logo.alt} width={logo.width} height={logo.height} sizes="196px" className="logo-strip__img" style={{ "--logo-w": `${width}px` }} />;
          return (
            <li key={index} className="logo-strip__item">
              {link && link.url ? <Link href={link.url}>{image}</Link> : image}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Deals({ module }: SectionProps) {
  const slides: { image: WpImage | false; number: string; label: string; discount: string }[] = module.slides || [];
  return (
    <section {...settings(module)} className="deal-section">
      <div className="deal">
        <div className="deal__text">
          <h2 className="h2">{module.heading}</h2>
          <Html html={module.content} className="deal__content module-content" />
          <CtaLink link={module.button} />
          {module.end_datetime && (
            <Countdown
              end={module.end_datetime}
              heading={module.timer_heading}
              labels={[module.label_days || "Days", module.label_hours || "Hr", module.label_minutes || "Mins", module.label_seconds || "Sec"]}
            />
          )}
        </div>
        {slides.length > 0 && (
          <DealSlider
            label={module.heading}
            slides={slides.map((slide, index) => (
              <div key={index} className="contents">
                {/* Not lazy: a slide must be there the moment it moves in. */}
                {slide.image && <Image src={slide.image.url} alt={slide.image.alt} width={slide.image.width} height={slide.image.height} sizes="404px" className="deal-slide__img" loading="eager" fetchPriority="low" />}
                <div className="deal-slide__card">
                  <p className="deal-slide__meta">
                    <span>{slide.number}</span>
                    <span className="deal-slide__rule" aria-hidden="true" />
                    <span>{slide.label}</span>
                  </p>
                  <p className="deal-slide__discount">{slide.discount}</p>
                </div>
              </div>
            ))}
          />
        )}
      </div>
    </section>
  );
}

const plain = (terms: unknown): Term[] => (Array.isArray(terms) ? terms : terms ? [terms as Term] : []);

async function ProductTabs({ module, morph }: SectionProps) {
  const limit = String(Number(module.limit) || 6);
  const almostGone = 5;
  let tabs: { label: string; slug: string; products: Product[] }[];
  if (module.listing_mode === "manual") {
    tabs = [{ label: module.heading, slug: "", products: await byIds(module.products) }];
  } else {
    tabs = await Promise.all(
      plain(module.categories).map(async (term) => ({
        label: term.name,
        slug: term.slug,
        products: (await getProducts({ product_cat: term.slug, per_page: limit })).products,
      })),
    );
  }
  if (!tabs.some((tab) => tab.products.length)) return null;
  const initial = Math.max(0, tabs.findIndex((tab) => tab.slug === plain(module.active_category)[0]?.slug));

  return (
    <section {...settings(module)} className="product-tabs-section">
      <div className="wrap">
        <div className="section-head">
          <h2 className="h2">{module.heading}</h2>
          <Html html={module.content} className="section-intro" />
        </div>
        {tabs.length > 1 ? (
          <Tabs
            initial={initial}
            tabs={tabs.map((tab, index) => ({
              label: tab.label,
              content: tab.products.length ? (
                <ProductCards products={tab.products} morph={morph && index === initial} almostGone={almostGone} />
              ) : (
                <p className="products-empty mt-12.5">No products here yet. Please check back soon.</p>
              ),
            }))}
          />
        ) : (
          <ProductCards products={tabs[0].products} morph={morph} almostGone={almostGone} />
        )}
        <div className="section-foot">
          <CtaLink link={module.button} />
        </div>
      </div>
    </section>
  );
}

/** Products picked by hand keep the editor's order. */
async function byIds(picked: { id: number }[] | false | null): Promise<Product[]> {
  const ids = (picked || []).map((item) => item.id);
  if (!ids.length) return [];
  const { products } = await getProducts({ include: ids.join(","), per_page: String(ids.length) });
  return ids.flatMap((id) => products.find((product) => product.id === id) ?? []);
}

async function Products({ module, morph }: SectionProps) {
  const count = String(Number(module.count) || 8);
  const queries: Record<string, Record<string, string>> = {
    sale: { on_sale: "true" },
    new: { orderby: "date", order: "DESC" },
    featured: { featured: "true" },
    popular: { orderby: "popularity", order: "DESC" },
    category: { product_cat: plain(module.category)[0]?.slug ?? "" },
  };
  const query = queries[module.source];
  const products = module.source === "manual" ? await byIds(module.products) : (await getProducts({ ...query, per_page: count })).products;
  if (!products.length && !module.empty_text) return null;

  return (
    <section {...settings(module)} className="product-grid-section section">
      <div className="wrap">
        <div className="section-head">
          <h2 className="h2">{module.heading}</h2>
          {module.intro && <p className="section-intro">{module.intro}</p>}
        </div>
        {products.length ? (
          <ProductGridBlock products={products} photos={await colorPhotos(products)} columns={module.columns === "3" ? 3 : 4} morph={morph} />
        ) : (
          <p className="product-grid-block__empty">{module.empty_text}</p>
        )}
        {module.button && (
          <div className="product-grid-block__more">
            <CtaLink link={module.button} />
          </div>
        )}
      </div>
    </section>
  );
}

type FeaturedSlide = {
  image: WpImage | false;
  tags: { label: string; position_x: string; position_y: string; label_side: string }[] | false;
  collection: string;
  title: string;
  description_label: string;
  description: string;
  size_label: string;
  sizes: string;
  price: string;
  button: WpLink | "";
};

function Featured({ module }: SectionProps) {
  const slides: FeaturedSlide[] = module.slides || [];
  return (
    <section {...settings(module)} className="featured-product-section">
      <FeaturedSlider
        slides={slides.map((slide, index) => {
          return (
            <div key={index} className="featured-product">
              <div className="featured-product__media">
                <Photo image={slide.image} sizes="(min-width: 64rem) 38vw, 80vw" className="featured-product__img" />
                <div className="featured-product__tags">
                  {(slide.tags || []).map((tag, place) => {
                    const left = tag.label_side === "left";
                    return (
                      <div key={place} className={`product-tag product-tag--${left ? "left" : "right"}`} style={{ left: `${tag.position_x}%`, top: `${tag.position_y}%` }}>
                        <span className="product-tag__dot" />
                        <svg className="product-tag__line" viewBox={left ? "0 0 140 21" : "0 0 80 21"} aria-hidden="true">
                          <path d={left ? "M140 .5H20L0 20.5" : "M0 .5H60L80 20.5"} />
                        </svg>
                        <span className="product-tag__label">{tag.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="featured-product__panel">
                <div className="featured-product__text">
                  <p className="featured-product__collection">{slide.collection}</p>
                  <h2 className="h2 featured-product__title">{slide.title}</h2>
                  {slide.description_label && <p className="featured-product__label">{slide.description_label}</p>}
                  <Html html={slide.description} className="featured-product__desc" />
                  {slide.sizes && (
                    <p className="featured-product__sizes">
                      <span className="featured-product__size-label">{slide.size_label}</span>
                      {slide.sizes.split(/[,\n]/).map((size) => (
                        <span key={size} className="size-chip">
                          {size.trim()}
                        </span>
                      ))}
                    </p>
                  )}
                  <p className="featured-product__price">
                    {slide.price}
                  </p>
                  <CtaLink link={slide.button} />
                </div>
              </div>
            </div>
          );
        })}
      />
    </section>
  );
}

async function Features({ module }: SectionProps) {
  const options = await getOptions();
  const list: { icon: WpImage | false; title: string; text: string }[] = (module.choose_page_level_option === "page" ? module.features : options.global_features_list) || [];
  if (!list.length) return null;
  return (
    <section {...settings(module)} className="features-section">
      <ul className="wrap features">
        {list.map((item) => (
          <li key={item.title} className="feature">
            {item.icon && (
              <span className="feature__icon">
                <Image src={item.icon.url} alt="" width={51} height={50} />
              </span>
            )}
            <span className="feature__text">
              <strong className="feature__title">{item.title}</strong>
              <span className="feature__desc">{item.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function Gallery({ module }: SectionProps) {
  const options = await getOptions();
  const own = module.choose_page_level_option === "page";
  const images: { image: WpImage | false; link: WpLink | "" }[] = (own ? module.images : options.global_gallery_images) || [];
  return (
    <section {...settings(module)} className="gallery-section section">
      <div className="wrap section-head">
        <h2 className="h2">{own ? module.heading : options.global_gallery_heading}</h2>
        <Html html={own ? module.content : options.global_gallery_content} className="section-intro" />
      </div>
      <ul className="gallery-strip">
        {images.map(({ image, link }, index) => {
          const photo = <Photo image={image} sizes="(min-width: 64rem) 17vw, 42vw" className="gallery-strip__img" />;
          return (
            <li key={index} className="gallery-strip__item">
              {link && link.url ? (
                <a href={link.url} target="_blank" rel="noopener noreferrer" aria-label={link.title || "Open on Instagram"}>
                  {photo}
                </a>
              ) : (
                photo
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

async function Testimonials({ module }: SectionProps) {
  const all = await getTestimonials(Number(module.limit) || 10);
  const picked: number[] = module.listing_mode === "manual" ? (module.testimonials || []).map((item: { id: number }) => item.id) : [];
  const items = picked.length ? picked.flatMap((id) => all.find((item) => item.id === id) ?? []) : all;
  if (!items.length) return null;
  return (
    <section {...settings(module)} className="testimonials-section section">
      <div className="wrap">
        <div className="section-head">
          <h2 className="h2">{module.heading}</h2>
          <Html html={module.content} className="section-intro" />
        </div>
        <TestimonialSlider
          cards={items.map((item) => (
            <figure key={item.id} className="testimonial-card">
              {item.image && (
                <div className="testimonial-card__photo">
                  <Image src={item.image.url} alt="" width={item.image.width} height={item.image.height} sizes="242px" />
                </div>
              )}
              <div className="testimonial-card__body">
                <blockquote className="testimonial-card__quote">{item.quote}</blockquote>
                <Stars rating={item.rating} />
                <figcaption className="testimonial-card__author">
                  <span className="testimonial-card__name">{item.name}</span>
                  <span className="testimonial-card__role">{item.role}</span>
                </figcaption>
              </div>
            </figure>
          ))}
        />
      </div>
    </section>
  );
}

type Package = {
  badge: string;
  title: string;
  price: string;
  old_price: string;
  price_note: string;
  image: WpImage | false;
  description: string;
  features: string;
  button: WpLink | "";
  highlight: boolean;
};

function Packages({ module }: SectionProps) {
  const packages: Package[] = module.packages || [];
  return (
    <section {...settings(module)} className="packages-section section">
      <div className="wrap">
        <div className="section-head">
          <h2 className="h2">{module.heading}</h2>
          <p className="section-intro">{module.intro}</p>
        </div>
        <ul className="packages">
          {packages.map((item) => (
            <li key={item.title} className={`package ${item.highlight ? "package--highlight" : ""}`}>
              {item.image && (
                <div className="package__media">
                  <Photo image={item.image} sizes="(min-width: 64rem) 407px, (min-width: 48rem) 50vw, 100vw" className="package__img" />
                  {item.badge && <span className="package__badge">{item.badge}</span>}
                </div>
              )}
              <div className="package__body">
                <h3 className="package__title">{item.title}</h3>
                {item.description && <p className="package__desc">{item.description}</p>}
                <p className="package__price">
                  <span className="package__amount">{item.price}</span>
                  {item.old_price && <del className="package__old">{item.old_price}</del>}
                  {item.price_note && <span className="package__note">{item.price_note}</span>}
                </p>
                <ul className="package__features">
                  {item.features
                    .split(/\r?\n/)
                    .filter(Boolean)
                    .map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                </ul>
                <CtaLink link={item.button} className={`btn package__btn ${item.highlight ? "" : "btn--outline"}`} />
              </div>
            </li>
          ))}
        </ul>
        {module.note && <p className="packages__note">{module.note}</p>}
      </div>
    </section>
  );
}
