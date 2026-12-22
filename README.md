# Fasco store

Next.js front end for the Fasco WooCommerce site. Products, content, cart, orders and customers stay in WordPress. The WP admin is still where the store is managed.

## Run it

1. Copy `.env.example` to `.env.local` and fill in the API address and key (WP admin > API Manager > API Keys).
2. `npm install`
3. `npm run dev` for development, or `npm run build` and `npm start` for the fast production version.

On a live server also set `SITE_URL` to the public address. In WP admin > API Manager > Settings, set the front-end address to the same value so password reset emails link here.

## Where things are

- `lib/data.ts` reads pages, products, menus and settings from the WP API Manager plugin, with caching.
- `lib/store-api.ts` talks to WooCommerce's Store API for the cart and checkout.
- `lib/session.ts` handles signed-in customers. Tokens stay in HTTP-only cookies.
- `components/modules.tsx` draws the page sections built in WordPress (ACF flexible content).
- `app/(site)` holds the pages with the shop header and footer, `app/(auth)` the sign-in pages. `app/(site)/[...path]` shows any WordPress page without its own route.
- `app/theme.css` holds the styles of the original WordPress theme. `app/globals.css` holds what only this app needs, such as the sliders and page transitions.

## Good to know

- Product changes in WordPress show within about 2 minutes, page content within about 10. Prices and stock are always checked again in the cart and at checkout.
- Wishlist and compare are saved in the visitor's browser.
- Payment methods that need no card form (bank transfer, cash on delivery) work. A card gateway with its own form needs to be added to `components/checkout-form.tsx`.
