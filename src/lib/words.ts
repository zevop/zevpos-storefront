import type { BusinessKind } from './types';

/*
 * The words the site uses, by kind of business: a restaurant has a menu, a
 * pharmacy has products that go out of stock, a salon has a price list of
 * services. Change them here to suit yours.
 */

export interface Words {
  /** What the list is called: "Menu", "Shop", "Price list". */
  list: string;
  /** "Search the menu". */
  search: string;
  /** One thing on it, and many: "item"/"items", "product"/"products". */
  one: string;
  many: string;
  /** When there's none left today: "Sold out", "Out of stock". */
  soldOut: string;
  /** schema.org types, so search engines know what this is. */
  schemaPlace: string;
  schemaThing: 'MenuItem' | 'Product' | 'Service';
  /** The picture in public/fallback for things without one. */
  fallback: 'food' | 'drink' | 'shop' | 'service';
}

const FOOD = (schemaPlace: string, fallback: Words['fallback'] = 'food'): Words => ({
  list: 'Menu',
  search: 'Search the menu',
  one: 'item',
  many: 'items',
  soldOut: 'Sold out',
  schemaPlace,
  schemaThing: 'MenuItem',
  fallback,
});

const SHOP = (schemaPlace: string): Words => ({
  list: 'Shop',
  search: 'Search products',
  one: 'product',
  many: 'products',
  soldOut: 'Out of stock',
  schemaPlace,
  schemaThing: 'Product',
  fallback: 'shop',
});

const WORDS: Record<BusinessKind, Words> = {
  restaurant: FOOD('Restaurant'),
  quick_service: FOOD('FastFoodRestaurant'),
  cafe_bakery: FOOD('CafeOrCoffeeShop', 'drink'),
  bar_lounge: FOOD('BarOrPub', 'drink'),
  food_truck_kiosk: FOOD('FoodEstablishment'),
  supermarket_grocery: SHOP('GroceryStore'),
  shop_boutique: SHOP('Store'),
  pharmacy: SHOP('Pharmacy'),
  salon_services: {
    list: 'Price list',
    search: 'Search services',
    one: 'service',
    many: 'services',
    soldOut: 'Not available today',
    schemaPlace: 'BeautySalon',
    schemaThing: 'Service',
    fallback: 'service',
  },
  other: {
    list: 'Menu',
    search: 'Search',
    one: 'item',
    many: 'items',
    soldOut: 'Sold out',
    schemaPlace: 'LocalBusiness',
    schemaThing: 'Product',
    fallback: 'shop',
  },
};

export function wordsFor(kind: BusinessKind | null | undefined): Words {
  return WORDS[kind ?? 'other'] ?? WORDS.other;
}

/** "1 item", "12 items". */
export function count(n: number, words: Words): string {
  return `${n} ${n === 1 ? words.one : words.many}`;
}

/** The picture for things without one. */
export function fallbackPicture(words: Words, configured: string | null): { light: string; dark: string | null } {
  if (configured) return { light: configured, dark: null };
  return { light: `/fallback/${words.fallback}.svg`, dark: `/fallback/${words.fallback}-dark.svg` };
}
