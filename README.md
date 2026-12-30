# ZevPOS Storefront

A website for a business that sells with [ZevPOS](https://www.zevpos.com). It's a store customers can order from, built on the menu, prices, stock, branches and brand the business already keeps in ZevPOS. Restaurants, cafés, bars, shops and salons can all use it: the words and pictures follow the kind of business.

- **Every branch has its own store** at its own address (`/lekki-phase-1`), with that branch's prices, what's sold out there and its opening hours. That's the page to put behind the QR code on the tables or in the window.
- **Order ahead for pickup** at the branches that take online orders. Each order reaches that branch's tills and kitchen screen like any other, and the customer can follow it from received to ready.
- **Made for phones first**, iPhone Safari included: a bottom tab bar, the basket always one tap away, and no zoomed-out pages.
- **Always up to date.** Change a price or mark an item sold out at the till, and ZevPOS tells the site straight away.
- **Your brand.** The name, logo and colour come from ZevPOS. You can change any of them in one file.
- **Put it online wherever you like:** ZevCloud, Vercel, Netlify, Cloudflare, Docker or your own server.

Next.js 16, React 19 and Tailwind CSS 4. MIT licence: it's yours to change.

## Start

You need Node.js 20.9 or later and a ZevPOS business.

1. **Turn on the headless API.** In the ZevPOS dashboard, open **Integrations** and turn on **Headless API**.
2. **Make a key.** In **Developers**, choose **Make a key**:
   - give it **Menu: read**;
   - to take orders, add **Orders: read and write**;
   - leave the branches open to all of them, or pick the ones this site is for.
3. **Get the code and run it:**

   ```sh
   git clone https://github.com/zevop/zevpos-storefront my-store
   cd my-store
   npm install
   cp .env.example .env.local   # then paste your key into it
   npm run dev
   ```

Open http://localhost:3000. If a setting is missing, the page shows which one.

To take orders at a branch, turn on online orders for that branch in the dashboard. Branches without them show their menu only.

## Make it yours

Most of it is in **`src/storefront.config.ts`**:

```ts
export const storefront = {
  brand: {
    colour: '#E4572E',      // null: the colour set in ZevPOS
    logo: '/logo.svg',      // put it in /public; null: the logo in ZevPOS
    cover: '/cover.jpg',    // a wide picture across the top; null: a band in your colour
    fallbackPicture: null,  // for items without a picture; null: one drawn for your kind of business
    roundness: 1,           // 0 is square corners, 2 is very round
  },
  ordering: true,           // false for a menu to browse only
  dialCode: '+234',         // for phone numbers typed without a country code
};
```

You only need to pick one colour. The lighter and darker shades for dark mode, and text that stays readable on top of the colour, are worked out from it.

To try colours before you choose, run with `BRAND_PREVIEW=1`. A **Try colours** button lets you switch between colours and see each one across the site. Use it for demos and trying things out, never on your live site.

Somewhere else in the code:

| To change | Look in |
| --- | --- |
| Fonts | `src/app/fonts.ts` |
| Background and text colours, light and dark | the top of `src/app/globals.css` |
| The pictures for items without one | `public/fallback/` |
| Words such as "Menu" and "Dishes" for each kind of business | `src/lib/words.ts` |
| The footer | `src/components/SiteFooter.tsx` |

## Keep it up to date

Pages are kept ready, so they load fast, and refreshed every five minutes. To show changes the moment they're made, let ZevPOS tell the site:

1. In **Developers**, choose **Add endpoint**:
   - the address is `https://<your site>/api/zevpos/webhook`;
   - choose the events about items, categories, prices, stock, branches and the business.
2. Copy its signing secret into `ZEVPOS_WEBHOOK_SECRET`.
3. Use **Send a test** to check that it answers.

The site checks every call is signed with your secret and turns away anything else.

## Settings

| Name | |
| --- | --- |
| `ZEVPOS_API_KEY` | Required. Your secret key. It only ever stays on the server. |
| `ZEVPOS_WEBHOOK_SECRET` | To refresh the site as soon as something changes. |
| `SITE_URL` | The site's address, for search engines and share cards. Most hosts provide one; set it once you have your own domain. |
| `BRAND_PREVIEW` | `1` shows the **Try colours** button. For demos only. |
| `ZEVPOS_API_URL` | Only to try the site against a ZevPOS of your own. The default is `https://api.zevpos.net`. |

## Put it online

The site builds without any settings, so set them in your host's settings, not in the code. Never commit `.env.local`: it holds your key.

**ZevCloud.** Make an app from your copy of this repository and add the settings. ZevCloud builds the `Dockerfile` that's included and runs it on the port it gives.

**Vercel.** Import the repository and add the settings. Nothing else is needed.

**Netlify.** Import the repository and add the settings. Netlify's Next.js support is automatic.

**Cloudflare.** Use the [OpenNext adapter](https://opennext.js.org/cloudflare):

```sh
npm install --save-dev @opennextjs/cloudflare wrangler
npx opennextjs-cloudflare build && npx opennextjs-cloudflare deploy
```

Add the settings as Worker secrets (`npx wrangler secret put ZEVPOS_API_KEY`).

**Docker**, for Fly.io, Railway, Render or any server:

```sh
docker build -t my-store .
docker run -p 3000:3000 -e ZEVPOS_API_KEY=zsk_live_... -e ZEVPOS_WEBHOOK_SECRET=whsec_... my-store
```

**Your own server.** Run `npm ci && npm run build && npm start`. It listens on `PORT`, 3000 by default.

## How it's put together

```
src/
  storefront.config.ts    your brand and settings
  app/
    page.tsx              the front door: straight to the store, or choose a branch
    [branch]/             a branch's store, item pages, search, basket, orders and visit page
    api/zevpos/webhook/   refreshes the site when ZevPOS sends a change
    api/orders/[id]/      an order's progress, for the page that follows it
  lib/zevpos.ts           every call to ZevPOS
  components/             the parts of each page
```

- The key is only used on the server. Orders are placed through a server action, so it never reaches the browser.
- Placing an order sends an `Idempotency-Key`, so a double tap or a retry on a bad connection never makes two orders.
- The basket and a customer's orders are kept in the browser, for each branch.

## Licence

MIT. Keep the "Powered by ZevPOS" line, change it or take it out: it's your site.
