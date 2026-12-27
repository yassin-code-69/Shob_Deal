export interface SizeOption {
  label: string;
  price: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  parentSlug?: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  createdAt?: string;
}

export interface Product {
  id: number;
  title: string;
  slug: string;
  sku: string;
  categorySlug: string;
  categoryName?: string;
  subcategorySlug?: string;
  subcategoryName?: string;
  subtitle: string;
  description: string;
  basePrice: number;
  compareAtPrice: number;
  badge: string;
  images: string[];
  finishes: string[];
  sizes: SizeOption[];
  specs: string[];
  stock: number;
  isFeatured: boolean;
  isCustomizable: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface GiftOptions {
  isGift: boolean;
  giftWrapColor: string;
  giftOccasion: string;
  giftMessage: string;
  hidePrice: boolean;
}

export interface CartItem {
  key: string;
  productId: number;
  slug: string;
  title: string;
  imageUrl: string;
  finish: string;
  sizeLabel: string;
  unitPrice: number;
  quantity: number;
  customNote: string;
}

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  productSlug: string;
  title: string;
  imageUrl: string;
  finish: string;
  sizeLabel: string;
  unitPrice: number;
  quantity: number;
  customNote: string;
}

export interface Order {
  id: number;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  address: string;
  city: string;
  deliveryZone: string;
  paymentMethod: string;
  isGift: boolean;
  giftWrapColor: string;
  giftOccasion: string;
  giftMessage: string;
  hidePrice: boolean;
  subtotal: number;
  giftWrapFee: number;
  shippingFee: number;
  total: number;
  status: string;
  notes: string;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CustomInquiry {
  id: number;
  name: string;
  company: string;
  phone: string;
  email: string;
  inquiryType: string;
  quantity: string;
  budgetRange: string;
  details: string;
  status: string;
  createdAt: string;
}

export interface StoreSettings {
  brandName: string;
  announcementText: string;
  promoStripText: string;
  whatsappNumber: string;
  supportEmail: string;
  storeAddress: string;
  dhakaShippingFee: number;
  outsideShippingFee: number;
  giftWrapFee: number;
}

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  lowStockProducts: number;
  openInquiries: number;
  giftOrdersCount: number;
  statusBreakdown: Record<string, number>;
  recentOrders: Order[];
}

export interface JournalSection {
  heading: string;
  body: string;
}

export interface JournalArticle {
  id?: number;
  slug: string;
  title: string;
  category: string;
  subcategoryLabel: string;
  date: string;
  readTime: string;
  excerpt: string;
  imageUrl: string;
  relatedProductSlug?: string;
  featured?: boolean;
  mostRead?: boolean;
  published?: boolean;
  sections: JournalSection[];
  createdAt?: string;
  updatedAt?: string;
}
