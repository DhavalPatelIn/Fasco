import { Suspense, type ReactNode } from "react";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getMenus, getOptions } from "@/lib/data";

/** Every page with the shop's header and footer. The sign-in pages in (auth) have their own layout. */
export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [menus, options] = await Promise.all([getMenus(), getOptions()]);
  const items = (menus.find((menu) => menu.locations.includes("menu-landing")) ?? menus.find((menu) => menu.locations.includes("menu-1")) ?? menus[0])?.items ?? [];

  return (
    <>
      <a href="#content" className="sr-only z-1000 rounded-[10px] bg-ink px-5 py-3 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      {/* The header marks the current page, which a prerendered shell does not know yet. */}
      <Suspense
        fallback={
          <div className="site-header">
            <div className="site-header__inner" />
          </div>
        }
      >
        <Header items={items} logo={options.header_logo || null} login={options.login_cta_button?.title} signup={options.header_menu_cta?.title} />
      </Suspense>
      <main id="content" className="site-main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <CartDrawer
        goal={{
          threshold: Number(options.free_shipping_threshold ?? 0),
          message: options.free_shipping_message ?? "",
          reached: options.free_shipping_reached ?? "",
        }}
      />
    </>
  );
}
