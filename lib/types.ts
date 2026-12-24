export type Locale = "sv" | "en";

export type Role = "customer" | "admin";

export type Localized = {
  sv: string;
  en: string;
};

export type Allergen =
  | "gluten"
  | "crustaceans"
  | "eggs"
  | "fish"
  | "peanuts"
  | "soy"
  | "milk"
  | "nuts"
  | "celery"
  | "mustard"
  | "sesame"
  | "sulphites"
  | "lupin"
  | "molluscs";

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
  vegan?: boolean;
  surplusStock?: number;
  ingredients?: Localized;
  allergens?: Allergen[];
  alcohol?: boolean;
  taste?: Localized;
  origin?: Localized;
  chefPick?: boolean;
  pieces?: number;
  pieceOptions?: number[];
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
  ordersPaused?: boolean;
  estimatedWaitMinutes?: number;
  pauseMessage?: Localized;
  packagingFee?: number;
};

export type LoyaltyLot = {
  id: string;
  orderId: string;
  amount: number;
  originalAmount: number;
  earnedAt: string;
  expiresAt: string;
  reminderSentAt: string | null;
};

export type LoyaltyLotUse = {
  lotId: string;
  amount: number;
  expiresAt: string;
  earnedAt: string;
  orderId: string;
};

export type SavedAddress = {
  id: string;
  label: string;
  address: string;
  postalCode: string;
  city: string;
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
  mustChangePassword: boolean;
  referralCode: string;
  referredBy: string | null;
  referralStatus: "none" | "pending" | "rewarded" | "rejected";
  referralRejectReason: string;
  referralCredit: number;
  deviceId: string | null;
  createdAt: string;
  loyaltyLots?: LoyaltyLot[];
  addresses?: SavedAddress[];
  allergies?: Allergen[];
  favorites?: string[];
};

export type CartItem = {
  productId: string;
  quantity: number;
  pieces?: number;
};

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "preparing"
  | "ready"
  | "delivering"
  | "completed"
  | "cancelled";

export type DeliveredBy = "courier" | "admin" | "customer";

export type PaymentMethod = "stripe" | "swish";

export type Fulfillment = "delivery" | "pickup";

export type OrderItem = {
  productId: string;
  name: Localized;
  price: number;
  quantity: number;
  image: string;
  complimentary?: boolean;
  pieces?: number;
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
  referralCreditUsed: number;
  loyaltyEarned: number;
  loyaltyAwarded: boolean;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: "unpaid" | "paid" | "failed";
  status: OrderStatus;
  stripeSessionId: string | null;
  stripeSessionIds: string[];
  swishId: string | null;
  swishIds: string[];
  swishToken: string | null;
  receiptSentAt: string | null;
  deliveryNumber: string | null;
  receiveCode: string | null;
  deliveredAt: string | null;
  deliveredBy: DeliveredBy | null;
  courierName: string;
  deliveryAttempts: number;
  customerConfirmedAt: string | null;
  deliveryIssue: string;
  deliveryIssueAt: string | null;
  deliveryNoticeSentAt: string | null;
  createdAt: string;
  scheduledFor?: string | null;
  ageConfirmed?: boolean;
  statusNoticeSentAt?: string | null;
  rating?: number | null;
  review?: string;
  ratedAt?: string | null;
  loyaltyLotsUsed?: LoyaltyLotUse[];
  surplusProductId?: string | null;
  surplusReserved?: boolean;
  packaging?: boolean;
  packagingFee?: number;
};

export type StoreData = {
  settings: StoreSettings;
  hours: OpeningHours;
  categories: Category[];
  products: Product[];
  users: User[];
  orders: Order[];
};

export type PublicUser = Omit<User, "passwordHash" | "googleId" | "deviceId">;

export type SessionPayload = {
  userId: string;
  role: Role;
  email: string;
  name: string;
};
