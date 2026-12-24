export type Locale = "sv" | "en";

export type Role = "customer" | "admin";

export type Localized = {
  sv: string;
  en: string;
};

export type Category = {
  id: string;
  name: Localized;
  sort: number;
};

export type Product = {
  id: string;
  categoryId: string;
  name: Localized;
  description: Localized;
  price: number;
  image: string;
  available: boolean;
  featured: boolean;
  spicy: boolean;
  vegetarian: boolean;
};

export type DayHours = {
  closed: boolean;
  open: string;
  close: string;
};

export type OpeningHours = Record<
  "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun",
  DayHours
>;

export type StoreSettings = {
  name: string;
  tagline: Localized;
  phone: string;
  email: string;
  address: string;
  city: string;
  swishNumber: string;
  deliveryFee: number;
  minOrder: number;
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  deliveryRadiusKm: number;
  originLat: number;
  originLng: number;
  loyaltyPercent: number;
};

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string | null;
  role: Role;
  phone: string;
  address: string;
  postalCode: string;
  city: string;
  loyaltyBalance: number;
  image: string | null;
  googleId: string | null;
  createdAt: string;
};

export type CartItem = {
  productId: string;
  quantity: number;
};

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "preparing"
  | "ready"
  | "delivering"
  | "completed"
  | "cancelled";

export type PaymentMethod = "stripe" | "swish";

export type Fulfillment = "delivery" | "pickup";

export type OrderItem = {
  productId: string;
  name: Localized;
  price: number;
  quantity: number;
  image: string;
};

export type Order = {
  id: string;
  userId: string;
  items: OrderItem[];
  fulfillment: Fulfillment;
  address: string;
  postalCode: string;
  city: string;
  phone: string;
  notes: string;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  loyaltyEarned: number;
  loyaltyAwarded: boolean;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: "unpaid" | "paid" | "failed";
  status: OrderStatus;
  stripeSessionId: string | null;
  swishId: string | null;
  createdAt: string;
};

export type StoreData = {
  settings: StoreSettings;
  hours: OpeningHours;
  categories: Category[];
  products: Product[];
  users: User[];
  orders: Order[];
};

export type PublicUser = Omit<User, "passwordHash" | "googleId">;

export type SessionPayload = {
  userId: string;
  role: Role;
  email: string;
  name: string;
};
