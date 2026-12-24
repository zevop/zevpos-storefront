/*
 * What the ZevPOS headless API answers (/v1), as this site reads it.
 * The full reference is at https://github.com/zevop/zevpos-storefront#the-api.
 */

/** A picture, whole and at 320, 640 and 1280 wide. */
export interface Picture {
  url: string;
  sizes: Record<string, string>;
}

export type BusinessKind =
  | 'restaurant'
  | 'quick_service'
  | 'cafe_bakery'
  | 'bar_lounge'
  | 'food_truck_kiosk'
  | 'supermarket_grocery'
  | 'shop_boutique'
  | 'pharmacy'
  | 'salon_services'
  | 'other';

export interface Business {
  object: 'business';
  id: string;
  name: string;
  /** What kind of business, as its owner said; null until they say. */
  kind: BusinessKind | null;
  /** ISO 4217, like NGN. Money is in minor units: 490000 is ₦4,900. */
  currency: string;
  brand: {
    colour: string;
    /** The brand colour itself. */
    hex: string;
    /** A light tint of it, for dark backgrounds. */
    soft_hex: string;
    /** A deep shade of it, for text on light tints. */
    deep_hex: string;
  };
  logo: Picture | null;
}

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export interface OpenStretch {
  /** "08:00", on the branch's own clock. */
  opens: string;
  /** "21:30"; earlier than `opens` when it runs past midnight. */
  closes: string;
}
export type WeekHours = Record<Weekday, OpenStretch[]>;

export interface Branch {
  object: 'branch';
  id: string;
  name: string;
  address: string | null;
  /** IANA, like Africa/Lagos. */
  time_zone: string;
  /** Null until the business sets them. */
  hours: WeekHours | null;
  hours_summary: string | null;
  open_now: boolean | null;
  /** Whether it takes orders through POST /v1/orders. */
  takes_orders: boolean;
  /** About how long an order takes to be ready, in minutes. */
  prep_minutes: number;
  /** Null: it takes no pickups. */
  pickup: { point: 'counter' | 'stand' } | null;
  /** Null: it doesn't deliver. Else the areas to choose from, each with its fee. */
  delivery: { areas: DeliveryArea[] } | null;
}

export interface DeliveryArea {
  id: string;
  name: string;
  /** Minor units, added to the order's total. */
  fee: number;
}

export interface Category {
  object: 'category';
  id: string;
  name: string;
  slug: string;
  position: number;
  description: string | null;
  description_html: string | null;
  picture: Picture | null;
  seo: { title: string | null; description: string | null };
  item_count: number;
}

export type Unavailable = 'not_sold_here' | 'sold_out';

/** A size or kind of an item, priced at the branch asked for. */
export interface Variant {
  object: 'variant';
  id: string;
  name: string | null;
  option_values: string[];
  sku: string | null;
  /** Minor units; null when it isn't sold at this branch. */
  price: number | null;
  available: boolean;
  unavailable_reason: Unavailable | null;
}

export interface Choice {
  object: 'choice';
  id: string;
  /** "Protein", "Spice level". */
  name: string;
  min_select: number;
  /** Null: as many as they like. */
  max_select: number | null;
  options: { id: string; name: string; price: number }[];
}

export interface Item {
  object: 'item';
  id: string;
  name: string;
  slug: string;
  category: string | null;
  /** A line for the menu. */
  summary: string | null;
  /** Longer, in Markdown, and as HTML. */
  description: string | null;
  description_html: string | null;
  picture: Picture | null;
  gallery: Picture[];
  currency: string;
  options: { name: string; values: string[] }[];
  variants: Variant[];
  choices: Choice[];
  taxes: { id: string; name: string; rate_bps: number; inclusive: boolean }[];
  /** Fields of the business's own, like "Allergens". */
  fields: { name: string; type: 'text' | 'number' | 'yes_no' | 'link'; value: string }[];
  seo: { title: string | null; description: string | null };
  tracks_stock: boolean;
  available: boolean;
}

export interface ListPage<T> {
  object: 'list';
  data: T[];
  has_more: boolean;
  next_cursor: string | null;
}

/** The API's refusals: `{ error: { code, message } }`. */
export interface ApiError {
  error: { type: string; code: string; message: string; param?: string };
}

export type OrderStatus = 'accepted' | 'ready' | 'out_for_delivery' | 'collected' | 'cancelled';

/** An order as the site shows it back to the customer. */
export interface Order {
  object: 'order';
  id: string;
  number: string;
  branch: string | null;
  status: OrderStatus;
  fulfilment: 'pickup' | 'delivery';
  due_at: string;
  address: string | null;
  /** Where a delivery goes and what it cost; null for a pickup. */
  delivery: { area: { id: string; name: string }; fee: number } | null;
  customer: { name: string; phone: string };
  note: string | null;
  currency: string;
  items: {
    id: string;
    item: string;
    variant: string;
    name: string;
    quantity: number;
    unit_price: number;
    choices: { id: string; name: string; price: number }[];
    total: number;
  }[];
  subtotal: number;
  tax: number;
  total: number;
  payment: { method: string; paid: number; due: number };
  created_at: string;
  cancelled_at: string | null;
  cancel_reason: string | null;
}
