import type {
  AdminUser,
  Category,
  CustomInquiry,
  DashboardStats,
  JournalArticle,
  Order,
  Product,
  StoreSettings,
} from "@/types";

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    let errMsg = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) errMsg = data.error;
    } catch {
      // ignore json parse failure
    }
    throw new Error(errMsg);
  }

  return res.json() as Promise<T>;
}

export const formatBDT = (amount: number): string => {
  return `৳ ${amount.toLocaleString("en-US")}`;
};

// Public APIs
export const api = {
  getSettings: () => request<StoreSettings>("/api/settings"),
  getCategories: () => request<Category[]>("/api/categories"),
  getProducts: (params?: {
    category?: string;
    sub?: string;
    search?: string;
    featured?: boolean;
    sale?: boolean;
    sort?: string;
  }) => {
    const qs = new URLSearchParams();
    if (params?.category && params.category !== "all")
      qs.set("category", params.category);
    if (params?.sub) qs.set("sub", params.sub);
    if (params?.search) qs.set("search", params.search);
    if (params?.featured) qs.set("featured", "true");
    if (params?.sale) qs.set("sale", "true");
    if (params?.sort) qs.set("sort", params.sort);
    const query = qs.toString() ? `?${qs.toString()}` : "";
    return request<Product[]>(`/api/products${query}`);
  },
  getProductBySlug: (slug: string) =>
    request<{ product: Product; related: Product[] }>(
      `/api/products/${encodeURIComponent(slug)}`
    ),
  getJournal: (params?: { category?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category && params.category !== "All")
      qs.set("category", params.category);
    if (params?.search) qs.set("search", params.search);
    const query = qs.toString() ? `?${qs.toString()}` : "";
    return request<JournalArticle[]>(`/api/journal${query}`);
  },
  getJournalBySlug: (slug: string) =>
    request<{ article: JournalArticle; related: JournalArticle[] }>(
      `/api/journal/${encodeURIComponent(slug)}`
    ),
  createOrder: (payload: {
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
    notes: string;
    items: {
      productId: number;
      finish: string;
      sizeLabel: string;
      quantity: number;
      customNote: string;
    }[];
  }) =>
    request<Order>("/api/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  trackOrder: (code: string) =>
    request<Order>(`/api/orders/track?code=${encodeURIComponent(code)}`),
  createInquiry: (payload: {
    name: string;
    company: string;
    phone: string;
    email: string;
    inquiryType: string;
    quantity: string;
    budgetRange: string;
    details: string;
  }) =>
    request<CustomInquiry>("/api/inquiries", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Admin APIs
  adminLogin: (email: string, password: string) =>
    request<{ token: string; user: AdminUser }>("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  adminMe: (token: string) =>
    request<AdminUser>("/api/admin/me", {}, token),
  adminChangePassword: (
    token: string,
    payload: { currentPassword: string; newPassword: string; newEmail?: string }
  ) =>
    request<{ updated: boolean; email: string }>(
      "/api/admin/change-password",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  adminStats: (token: string) =>
    request<DashboardStats>("/api/admin/stats", {}, token),
  adminProducts: (token: string) =>
    request<Product[]>("/api/admin/products", {}, token),
  adminCreateProduct: (token: string, data: Partial<Product>) =>
    request<Product>(
      "/api/admin/products",
      { method: "POST", body: JSON.stringify(data) },
      token
    ),
  adminUpdateProduct: (token: string, id: number, data: Partial<Product>) =>
    request<Product>(
      `/api/admin/products/${id}`,
      { method: "PUT", body: JSON.stringify(data) },
      token
    ),
  adminDeleteProduct: (token: string, id: number) =>
    request<{ deleted: boolean }>(
      `/api/admin/products/${id}`,
      { method: "DELETE" },
      token
    ),
  adminCreateCategory: (token: string, data: Partial<Category>) =>
    request<Category>(
      "/api/admin/categories",
      { method: "POST", body: JSON.stringify(data) },
      token
    ),
  adminDeleteCategory: (token: string, id: number) =>
    request<{ deleted: boolean }>(
      `/api/admin/categories/${id}`,
      { method: "DELETE" },
      token
    ),
  adminOrders: (token: string, status?: string) =>
    request<Order[]>(
      `/api/admin/orders${status && status !== "all" ? `?status=${status}` : ""}`,
      {},
      token
    ),
  adminUpdateOrderStatus: (
    token: string,
    id: number,
    status: string,
    notes?: string
  ) =>
    request<{ id: number; status: string }>(
      `/api/admin/orders/${id}/status`,
      { method: "PATCH", body: JSON.stringify({ status, notes: notes || "" }) },
      token
    ),
  adminInquiries: (token: string) =>
    request<CustomInquiry[]>("/api/admin/inquiries", {}, token),
  adminUpdateInquiryStatus: (token: string, id: number, status: string) =>
    request<{ id: number; status: string }>(
      `/api/admin/inquiries/${id}/status`,
      { method: "PATCH", body: JSON.stringify({ status }) },
      token
    ),
  adminUpdateSettings: (token: string, settings: StoreSettings) =>
    request<StoreSettings>(
      "/api/admin/settings",
      { method: "PUT", body: JSON.stringify(settings) },
      token
    ),
  adminUploadImage: (token: string, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return request<{ url: string }>(
      "/api/admin/upload",
      { method: "POST", body: fd },
      token
    );
  },
  adminJournal: (token: string) =>
    request<JournalArticle[]>("/api/admin/journal", {}, token),
  adminCreateJournal: (token: string, data: Partial<JournalArticle>) =>
    request<JournalArticle>(
      "/api/admin/journal",
      { method: "POST", body: JSON.stringify(data) },
      token
    ),
  adminUpdateJournal: (
    token: string,
    id: number,
    data: Partial<JournalArticle>
  ) =>
    request<JournalArticle>(
      `/api/admin/journal/${id}`,
      { method: "PUT", body: JSON.stringify(data) },
      token
    ),
  adminDeleteJournal: (token: string, id: number) =>
    request<{ deleted: boolean }>(
      `/api/admin/journal/${id}`,
      { method: "DELETE" },
      token
    ),
};
