"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  ExternalLink,
  Gift,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
  X,
  Edit3,
} from "lucide-react";
import { api, formatBDT } from "@/lib/api";
import { BrandLogo } from "@/components/BrandLogo";
import { JournalRichEditor } from "@/components/JournalRichEditor";
import type {
  AdminUser,
  Category,
  CustomInquiry,
  DashboardStats,
  JournalArticle,
  JournalSection,
  Order,
  Product,
  SizeOption,
  StoreSettings,
} from "@/types";

type AdminTab =
  | "overview"
  | "products"
  | "orders"
  | "journal"
  | "inquiries"
  | "settings";

const JOURNAL_CATEGORY_OPTIONS = [
  "Home Décor & Styling",
  "Gifting Guides",
  "Art & Meaning",
  "Customer Stories",
];

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "crafting",
  "shipped",
  "delivered",
  "cancelled",
];

const LOCAL_GALLERY_CHOICES = [
  "/images/shobdeal/4-qul-collection.jpg",
  "/images/shobdeal/beyond-the-horizon.jpg",
  "/images/shobdeal/cover-gallery.jpg",
  "/images/shobdeal/custom-memory-frame.jpg",
  "/images/shobdeal/gallery-trio.jpg",
  "/images/shobdeal/corporate-gift-diary.jpg",
  "/images/curated/corporate-hamper.jpg",
  "/images/curated/nikahnama-frame.jpg",
  "/images/curated/stories-of-soul.jpg",
  "/images/curated/islamic-calligraphy.jpg",
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [inquiries, setInquiries] = useState<CustomInquiry[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [journalArticles, setJournalArticles] = useState<JournalArticle[]>([]);
  const [prodSearch, setProdSearch] = useState("");
  const [prodCatFilter, setProdCatFilter] = useState("all");
  const [toast, setToast] = useState("");

  // Journal Modal State
  const [journalModalOpen, setJournalModalOpen] = useState(false);
  const [editingJournal, setEditingJournal] = useState<JournalArticle | null>(
    null
  );
  const [jTitle, setJTitle] = useState("");
  const [jSlug, setJSlug] = useState("");
  const [jCategory, setJCategory] = useState("Home Décor & Styling");
  const [jSubLabel, setJSubLabel] = useState("");
  const [jDate, setJDate] = useState("");
  const [jReadTime, setJReadTime] = useState("4 min read");
  const [jExcerpt, setJExcerpt] = useState("");
  const [jImageURL, setJImageURL] = useState(LOCAL_GALLERY_CHOICES[0]);
  const [jRelatedProductSlug, setJRelatedProductSlug] = useState("");
  const [jSections, setJSections] = useState<JournalSection[]>([
    { heading: "", body: "" },
  ]);
  const [jFeatured, setJFeatured] = useState(false);
  const [jMostRead, setJMostRead] = useState(false);
  const [jPublished, setJPublished] = useState(true);
  const [jUploading, setJUploading] = useState(false);

  // Product Modal State
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [pTitle, setPTitle] = useState("");
  const [pSlug, setPSlug] = useState("");
  const [pSKU, setPSKU] = useState("");
  const [pCategory, setPCategory] = useState("home-decor-frames");
  const [pSubcategory, setPSubcategory] = useState("");
  const [pSubtitle, setPSubtitle] = useState("");
  const [pDescription, setPDescription] = useState("");
  const [pBasePrice, setPBasePrice] = useState(1450);
  const [pComparePrice, setPComparePrice] = useState(1750);
  const [pBadge, setPBadge] = useState("");
  const [pStock, setPStock] = useState(25);
  const [pImageURL, setPImageURL] = useState(LOCAL_GALLERY_CHOICES[0]);
  const [pExtraImages, setPExtraImages] = useState<string[]>([]);
  const [pFinishes, setPFinishes] = useState("Natural Wood, Black, White, Walnut");
  const [pSizes, setPSizes] = useState<SizeOption[]>([
    { label: "12×10 in", price: 1450 },
    { label: "16×12 in", price: 1950 },
  ]);
  const [pSpecs, setPSpecs] = useState(
    "Seasoned hardwood molding\nCrystal-clear protective glass\nFade-resistant archival print"
  );
  const [pFeatured, setPFeatured] = useState(true);
  const [pCustomizable, setPCustomizable] = useState(true);
  const [pActive, setPActive] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Category Form State
  const [newCatName, setNewCatName] = useState("");
  const [newCatParent, setNewCatParent] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newCatImage, setNewCatImage] = useState(LOCAL_GALLERY_CHOICES[0]);
  const [catUploading, setCatUploading] = useState(false);

  // Security / Password Form State
  const [secEmail, setSecEmail] = useState("");
  const [secCurrentPass, setSecCurrentPass] = useState("");
  const [secNewPass, setSecNewPass] = useState("");
  const [secConfirmPass, setSecConfirmPass] = useState("");
  const [secSaving, setSecSaving] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const loadAll = useCallback(
    async (authToken: string) => {
      try {
        const [st, prods, cats, ords, inqs, sets, journals] = await Promise.all([
          api.adminStats(authToken),
          api.adminProducts(authToken),
          api.getCategories(),
          api.adminOrders(authToken, orderStatusFilter),
          api.adminInquiries(authToken),
          api.getSettings(),
          api.adminJournal(authToken),
        ]);
        setStats(st);
        setProducts(prods);
        setCategories(cats);
        setOrders(ords);
        setInquiries(inqs);
        setSettings(sets);
        setJournalArticles(journals);
      } catch {
        // ignore partial fetch error
      }
    },
    [orderStatusFilter]
  );

  useEffect(() => {
    const saved = localStorage.getItem("shobdeal_admin_token");
    if (!saved) {
      router.replace("/admin/login");
      return;
    }
    api
      .adminMe(saved)
      .then(async (u) => {
        setToken(saved);
        setUser(u);
        await loadAll(saved);
        setLoading(false);
      })
      .catch(() => {
        localStorage.removeItem("shobdeal_admin_token");
        router.replace("/admin/login");
      });
  }, [router, loadAll]);

  useEffect(() => {
    if (!token) return;
    api.adminOrders(token, orderStatusFilter).then(setOrders).catch(() => {});
  }, [token, orderStatusFilter]);

  const handleLogout = () => {
    localStorage.removeItem("shobdeal_admin_token");
    router.push("/admin/login");
  };

  const openCreateProduct = () => {
    setEditingProduct(null);
    setPTitle("");
    setPSlug("");
    setPSKU("");
    setPCategory("");
    setPSubcategory("");
    setPSubtitle("");
    setPDescription("");
    setPBasePrice(1450);
    setPComparePrice(1750);
    setPBadge("New Arrival");
    setPStock(25);
    setPImageURL(LOCAL_GALLERY_CHOICES[0]);
    setPExtraImages([]);
    setPFinishes("Natural Wood, Black, White, Walnut");
    setPSizes([
      { label: "12×10 in", price: 1450 },
      { label: "16×12 in", price: 1950 },
      { label: "20×16 in", price: 2650 },
    ]);
    setPSpecs(
      "Seasoned hardwood molding\nProtective crystal glass cover\n260gsm fade-resistant archival print"
    );
    setPFeatured(true);
    setPCustomizable(true);
    setPActive(true);
    setProductModalOpen(true);
  };

  const openEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setPTitle(prod.title);
    setPSlug(prod.slug);
    setPSKU(prod.sku);
    setPCategory(prod.categorySlug);
    setPSubcategory(prod.subcategorySlug || "");
    setPSubtitle(prod.subtitle);
    setPDescription(prod.description);
    setPBasePrice(prod.basePrice);
    setPComparePrice(prod.compareAtPrice);
    setPBadge(prod.badge);
    setPStock(prod.stock);
    setPImageURL(prod.images?.[0] || LOCAL_GALLERY_CHOICES[0]);
    setPExtraImages((prod.images || []).slice(1));
    setPFinishes((prod.finishes || []).join(", "));
    setPSizes(
      prod.sizes && prod.sizes.length > 0
        ? prod.sizes
        : [{ label: "Standard", price: prod.basePrice }]
    );
    setPSpecs((prod.specs || []).join("\n"));
    setPFeatured(prod.isFeatured);
    setPCustomizable(prod.isCustomizable);
    setPActive(prod.isActive);
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const payload: Partial<Product> = {
      title: pTitle,
      slug: pSlug,
      sku: pSKU,
      categorySlug: pCategory,
      subcategorySlug: pSubcategory,
      subtitle: pSubtitle,
      description: pDescription,
      basePrice: Number(pBasePrice),
      compareAtPrice: Number(pComparePrice),
      badge: pBadge,
      stock: Number(pStock),
      images: [pImageURL, ...pExtraImages].map((s) => s.trim()).filter(Boolean),
      finishes: pFinishes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      sizes: pSizes.filter((s) => s.label.trim() && s.price > 0),
      specs: pSpecs
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      isFeatured: pFeatured,
      isCustomizable: pCustomizable,
      isActive: pActive,
    };

    try {
      if (editingProduct) {
        await api.adminUpdateProduct(token, editingProduct.id, payload);
        showToast("Product updated");
      } else {
        await api.adminCreateProduct(token, payload);
        showToast("Product created");
      }
      setProductModalOpen(false);
      await loadAll(token);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save product");
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!token || !confirm("Delete this product permanently?")) return;
    await api.adminDeleteProduct(token, id);
    showToast("Product deleted");
    await loadAll(token);
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0 || !token) return;
    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const res = await api.adminUploadImage(token, file);
        uploadedUrls.push(res.url);
      }
      if (uploadedUrls.length > 0) {
        const isDefault =
          !pImageURL || LOCAL_GALLERY_CHOICES.includes(pImageURL);
        if (isDefault) {
          setPImageURL(uploadedUrls[0]);
          if (uploadedUrls.length > 1) {
            setPExtraImages((prev) => [...prev, ...uploadedUrls.slice(1)]);
          }
        } else {
          setPExtraImages((prev) => [...prev, ...uploadedUrls]);
        }
        showToast(
          uploadedUrls.length > 1
            ? `${uploadedUrls.length} images uploaded`
            : "Image uploaded"
        );
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleUploadCategoryImage = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setCatUploading(true);
    try {
      const res = await api.adminUploadImage(token, file);
      setNewCatImage(res.url);
      showToast("Category image uploaded");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setCatUploading(false);
      e.target.value = "";
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (secNewPass !== secConfirmPass) {
      showToast("New passwords do not match");
      return;
    }
    setSecSaving(true);
    try {
      const res = await api.adminChangePassword(token, {
        currentPassword: secCurrentPass,
        newPassword: secNewPass,
        newEmail: secEmail.trim() || undefined,
      });
      setUser((prev) => (prev ? { ...prev, email: res.email } : prev));
      setSecCurrentPass("");
      setSecNewPass("");
      setSecConfirmPass("");
      setSecEmail("");
      showToast("Admin login credentials updated");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update credentials"
      );
    } finally {
      setSecSaving(false);
    }
  };

  const handleOrderStatusChange = async (orderId: number, status: string) => {
    if (!token) return;
    await api.adminUpdateOrderStatus(token, orderId, status);
    showToast(`Order marked ${status}`);
    await loadAll(token);
  };

  const handleInquiryStatusChange = async (id: number, status: string) => {
    if (!token) return;
    await api.adminUpdateInquiryStatus(token, id, status);
    showToast(`Inquiry marked ${status}`);
    await loadAll(token);
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newCatName.trim()) return;
    await api.adminCreateCategory(token, {
      name: newCatName,
      parentSlug: newCatParent,
      description: newCatDesc,
      imageUrl: newCatImage || LOCAL_GALLERY_CHOICES[0],
      sortOrder: categories.length + 1,
    });
    setNewCatName("");
    setNewCatParent("");
    setNewCatDesc("");
    setNewCatImage(LOCAL_GALLERY_CHOICES[0]);
    showToast(newCatParent ? "Sub-category added" : "Category added");
    await loadAll(token);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !settings) return;
    await api.adminUpdateSettings(token, settings);
    showToast("Storefront settings saved");
  };

  const openCreateJournal = () => {
    setEditingJournal(null);
    setJTitle("");
    setJSlug("");
    setJCategory("Home Décor & Styling");
    setJSubLabel("");
    setJDate(
      new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })
    );
    setJReadTime("4 min read");
    setJExcerpt("");
    setJImageURL(LOCAL_GALLERY_CHOICES[0]);
    setJRelatedProductSlug("");
    setJSections([{ heading: "", body: "" }]);
    setJFeatured(false);
    setJMostRead(false);
    setJPublished(true);
    setJournalModalOpen(true);
  };

  const openEditJournal = (art: JournalArticle) => {
    setEditingJournal(art);
    setJTitle(art.title);
    setJSlug(art.slug);
    setJCategory(art.category);
    setJSubLabel(art.subcategoryLabel);
    setJDate(art.date);
    setJReadTime(art.readTime);
    setJExcerpt(art.excerpt);
    setJImageURL(art.imageUrl || LOCAL_GALLERY_CHOICES[0]);
    setJRelatedProductSlug(art.relatedProductSlug || "");
    setJSections(
      art.sections && art.sections.length > 0
        ? art.sections
        : [{ heading: "", body: "" }]
    );
    setJFeatured(Boolean(art.featured));
    setJMostRead(Boolean(art.mostRead));
    setJPublished(art.published !== false);
    setJournalModalOpen(true);
  };

  const handleUploadJournalImage = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setJUploading(true);
    try {
      const res = await api.adminUploadImage(token, file);
      setJImageURL(res.url);
      showToast("Cover image uploaded");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setJUploading(false);
      e.target.value = "";
    }
  };

  const handleSaveJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const payload: Partial<JournalArticle> = {
      title: jTitle,
      slug: jSlug,
      category: jCategory,
      subcategoryLabel: jSubLabel || jCategory,
      date: jDate,
      readTime: jReadTime,
      excerpt: jExcerpt,
      imageUrl: jImageURL,
      relatedProductSlug: jRelatedProductSlug,
      sections: jSections.filter((s) => s.heading.trim() || s.body.trim()),
      featured: jFeatured,
      mostRead: jMostRead,
      published: jPublished,
    };

    try {
      if (editingJournal?.id) {
        await api.adminUpdateJournal(token, editingJournal.id, payload);
        showToast("Journal article updated");
      } else {
        await api.adminCreateJournal(token, payload);
        showToast(
          jPublished ? "Journal article published" : "Draft saved"
        );
      }
      setJournalModalOpen(false);
      await loadAll(token);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save article");
    }
  };

  const handleToggleJournalPublish = async (art: JournalArticle) => {
    if (!token || !art.id) return;
    try {
      await api.adminUpdateJournal(token, art.id, {
        ...art,
        published: !art.published,
      });
      showToast(art.published ? "Moved to Drafts" : "Article published live");
      await loadAll(token);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const handleDeleteJournal = async (id: number) => {
    if (!token || !confirm("Delete this journal article permanently?")) return;
    await api.adminDeleteJournal(token, id);
    showToast("Journal article deleted");
    await loadAll(token);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f6f5f2] text-xs uppercase tracking-[0.2em] text-[#5c5c58]">
        Loading ShobDeal Studio Admin...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f5f2] flex flex-col lg:flex-row">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#173530] text-white px-5 py-3 text-xs font-semibold tracking-wide shadow-lg">
          {toast}
        </div>
      )}

      {/* Left Sidebar */}
      <aside className="w-full lg:w-64 bg-[#0a0a0a] text-white flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-white/10 flex items-center justify-between lg:block">
            <BrandLogo variant="light" size="md" />
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#8cc2b7] mt-1">
              Unified Studio Admin
            </p>
          </div>

          <nav className="p-4 flex lg:flex-col gap-1 overflow-x-auto">
            {[
              { id: "overview", label: "Overview", icon: LayoutDashboard },
              { id: "products", label: "Products", icon: Package },
              { id: "orders", label: "Orders", icon: ShoppingBag },
              { id: "journal", label: "The Journal", icon: BookOpen },
              { id: "inquiries", label: "Corporate & Custom", icon: Briefcase },
              { id: "settings", label: "Categories & Settings", icon: Settings },
            ].map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id as AdminTab)}
                  className={`flex items-center gap-3 px-4 py-3 text-xs font-medium tracking-wide whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? "bg-[#173530] text-white"
                      : "text-white/70 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="px-3 py-2 text-[11px] text-white/60 truncate">
            Signed in as <strong className="text-white">{user?.email}</strong>
          </div>
          <Link
            href="/"
            className="flex items-center justify-between px-3 py-2 text-xs text-[#8cc2b7] hover:bg-white/5"
          >
            <span>Live Storefront</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-300 hover:bg-white/5 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl">
        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && stats && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#173530]">
                  Executive Snapshot
                </p>
                <h1 className="font-serif text-3xl text-[#0a0a0a] mt-1">
                  ShobDeal Performance
                </h1>
              </div>
              <button
                type="button"
                onClick={openCreateProduct}
                className="inline-flex items-center gap-2 bg-[#173530] text-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Add New Edition
              </button>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: "Gross Revenue",
                  value: formatBDT(stats.totalRevenue),
                  sub: `${stats.totalOrders} total orders`,
                },
                {
                  label: "Pending Orders",
                  value: String(stats.pendingOrders),
                  sub: `${stats.giftOrdersCount} wrapped as gifts`,
                },
                {
                  label: "Catalog Editions",
                  value: String(stats.totalProducts),
                  sub: `${stats.lowStockProducts} low stock`,
                },
                {
                  label: "Open B2B Inquiries",
                  value: String(stats.openInquiries),
                  sub: "Corporate & Custom",
                },
              ].map((kpi, i) => (
                <div
                  key={i}
                  className="bg-white border border-[#e6e4df] p-5 space-y-1"
                >
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#6d6b66]">
                    {kpi.label}
                  </p>
                  <p className="text-2xl font-bold text-[#0a0a0a]">
                    {kpi.value}
                  </p>
                  <p className="text-[11px] text-[#173530]">{kpi.sub}</p>
                </div>
              ))}
            </div>

            {/* Recent Orders */}
            <div className="bg-white border border-[#e6e4df]">
              <div className="px-6 py-4 border-b border-[#e6e4df] flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0a0a0a]">
                  Recent Orders
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("orders")}
                  className="text-xs font-medium text-[#173530] underline cursor-pointer"
                >
                  Manage All Orders
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#faf9f7] text-[#5c5c58] uppercase tracking-[0.1em]">
                    <tr>
                      <th className="px-5 py-3">Order</th>
                      <th className="px-5 py-3">Customer</th>
                      <th className="px-5 py-3">Gifting</th>
                      <th className="px-5 py-3">Total</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#efede8]">
                    {stats.recentOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="px-5 py-3.5 font-mono font-semibold">
                          {o.orderCode}
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-[#0a0a0a]">
                            {o.customerName}
                          </p>
                          <p className="text-[11px] text-[#6d6b66]">
                            {o.city} · {o.customerPhone}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          {o.isGift ? (
                            <span className="inline-flex items-center gap-1 bg-[#f5f0e8] text-[#173530] px-2 py-0.5 text-[11px] font-medium">
                              <Gift className="h-3 w-3" /> {o.giftOccasion}
                            </span>
                          ) : (
                            <span className="text-[#9b9890]">Standard</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 font-semibold">
                          {formatBDT(o.total)}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="uppercase text-[10px] font-semibold tracking-[0.12em] bg-[#f6f5f2] px-2.5 py-1">
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS */}
        {activeTab === "products" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-3xl text-[#0a0a0a]">
                  Catalog &amp; Editions ({products.length})
                </h1>
                <p className="text-xs text-[#6d6b66] mt-0.5">
                  Create, update pricing/variants, upload photos, or toggle
                  featured status.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateProduct}
                className="inline-flex items-center gap-2 bg-[#173530] text-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Add Product
              </button>
            </div>

            {(() => {
              const filteredAdminProducts = products.filter((p) => {
                const catOk =
                  prodCatFilter === "all" ||
                  p.categorySlug === prodCatFilter ||
                  p.subcategorySlug === prodCatFilter;
                const q = prodSearch.trim().toLowerCase();
                const qOk =
                  !q ||
                  p.title.toLowerCase().includes(q) ||
                  p.sku.toLowerCase().includes(q) ||
                  (p.categoryName || "").toLowerCase().includes(q);
                return catOk && qOk;
              });
              return (
                <>
                  <div className="flex flex-wrap items-center gap-3 bg-white border border-[#e6e4df] p-3">
                    <input
                      type="text"
                      value={prodSearch}
                      onChange={(e) => setProdSearch(e.target.value)}
                      placeholder="Search products by name, SKU, or category..."
                      className="flex-1 min-w-[200px] border border-[#dcdad4] px-3 py-2 text-xs text-[#0a0a0a] focus:border-[#173530] focus:outline-none"
                    />
                    <select
                      value={prodCatFilter}
                      onChange={(e) => setProdCatFilter(e.target.value)}
                      className="border border-[#dcdad4] px-3 py-2 text-xs bg-white text-[#0a0a0a]"
                    >
                      <option value="all">
                        All Categories ({products.length})
                      </option>
                      {categories.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.parentSlug ? `↳ ${c.name}` : c.name}
                        </option>
                      ))}
                    </select>
                    <span className="text-[11px] text-[#6d6b66] ml-auto">
                      Showing {filteredAdminProducts.length} of {products.length}
                    </span>
                  </div>

                  <div className="bg-white border border-[#e6e4df] overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#faf9f7] text-[#5c5c58] uppercase tracking-[0.1em]">
                        <tr>
                          <th className="px-5 py-3">Edition</th>
                          <th className="px-5 py-3">Category</th>
                          <th className="px-5 py-3">Price</th>
                          <th className="px-5 py-3">Stock</th>
                          <th className="px-5 py-3">Flags</th>
                          <th className="px-5 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#efede8]">
                        {filteredAdminProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-[#faf9f7]">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              p.images?.[0] ||
                              "/images/shobdeal/cover-gallery.jpg"
                            }
                            alt={p.title}
                            className="h-12 w-10 object-cover border border-[#e6e4df]"
                          />
                          <div>
                            <p className="font-medium text-[#0a0a0a]">
                              {p.title}
                            </p>
                            <p className="text-[11px] text-[#6d6b66]">
                              {p.sku}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-[#5c5c58]">
                        <p>{p.categoryName || p.categorySlug}</p>
                        {p.subcategoryName && (
                          <p className="text-[11px] text-[#173530] mt-0.5">
                            ↳ {p.subcategoryName}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-semibold">
                        {formatBDT(p.basePrice)}
                      </td>
                      <td className="px-5 py-3.5">{p.stock}</td>
                      <td className="px-5 py-3.5 space-x-1">
                        {p.isFeatured && (
                          <span className="bg-[#173530] text-white px-2 py-0.5 text-[10px]">
                            Featured
                          </span>
                        )}
                        {!p.isActive && (
                          <span className="bg-red-100 text-red-700 px-2 py-0.5 text-[10px]">
                            Hidden
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          className="inline-flex items-center gap-1 border border-[#dcdad4] px-2.5 py-1.5 hover:border-[#0a0a0a] cursor-pointer"
                        >
                          <Edit3 className="h-3 w-3" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          className="inline-flex items-center gap-1 border border-red-200 text-red-600 px-2.5 py-1.5 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredAdminProducts.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-8 text-center text-xs text-[#6d6b66]"
                      >
                        No products match your search or category filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
                </>
              );
            })()}
          </div>
        )}

        {/* TAB 3: ORDERS */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-3xl text-[#0a0a0a]">
                  Order Pipeline ({orders.length})
                </h1>
                <p className="text-xs text-[#6d6b66] mt-0.5">
                  Inspect gift wrap messages, frame finishes, and advance
                  fulfillment status.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["all", ...ORDER_STATUSES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] cursor-pointer ${
                      orderStatusFilter === st
                        ? "bg-[#173530] text-white"
                        : "bg-white border border-[#e6e4df] text-[#0a0a0a]"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {orders.map((o) => (
                <div
                  key={o.id}
                  className="bg-white border border-[#e6e4df] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#efede8] pb-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-bold text-[#0a0a0a]">
                          {o.orderCode}
                        </span>
                        <span className="text-[11px] uppercase tracking-[0.12em] bg-[#f6f5f2] px-2.5 py-0.5">
                          {o.paymentMethod}
                        </span>
                        {o.isGift && (
                          <span className="inline-flex items-center gap-1 bg-[#f5f0e8] text-[#173530] px-2.5 py-0.5 text-[11px] font-semibold">
                            <Gift className="h-3 w-3" /> Gift: {o.giftOccasion} (
                            {o.giftWrapColor})
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5c5c58] mt-1">
                        {o.customerName} · {o.customerPhone} · {o.address},{" "}
                        {o.city}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-base font-bold text-[#173530]">
                        {formatBDT(o.total)}
                      </span>
                      <select
                        value={o.status}
                        onChange={(e) =>
                          handleOrderStatusChange(o.id, e.target.value)
                        }
                        className="border border-[#dcdad4] bg-[#faf9f7] px-3 py-1.5 text-xs font-semibold uppercase"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {o.items.map((it) => (
                      <div
                        key={it.id}
                        className="flex items-center gap-3 bg-[#faf9f7] p-2.5 border border-[#efede8]"
                      >
                        <img
                          src={
                            it.imageUrl || "/images/shobdeal/cover-gallery.jpg"
                          }
                          alt={it.title}
                          className="h-12 w-10 object-cover"
                        />
                        <div>
                          <p className="font-medium text-[#0a0a0a]">
                            {it.title} × {it.quantity}
                          </p>
                          <p className="text-[#6d6b66]">
                            {it.finish} · {it.sizeLabel} ·{" "}
                            {formatBDT(it.unitPrice)}
                          </p>
                          {it.customNote && (
                            <p className="text-[#173530] font-medium">
                              Custom: {it.customNote}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {o.isGift && o.giftMessage && (
                    <div className="bg-[#f5f0e8] px-4 py-2.5 text-xs text-[#173530]">
                      <strong>Gift Card Message:</strong> &ldquo;{o.giftMessage}
                      &rdquo;{" "}
                      {o.hidePrice ? "· (Hide Price on Slip)" : ""}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: THE JOURNAL */}
        {activeTab === "journal" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-3xl text-[#0a0a0a]">
                  The Journal ({journalArticles.length})
                </h1>
                <p className="text-xs text-[#6d6b66] mt-0.5">
                  Publish, edit, or draft editorial stories. The latest
                  published article automatically highlights on the Home Page.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateJournal}
                className="inline-flex items-center gap-2 bg-[#173530] text-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Publish New Article
              </button>
            </div>

            <div className="bg-white border border-[#e6e4df] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#faf9f7] text-[#5c5c58] uppercase tracking-[0.1em]">
                  <tr>
                    <th className="px-5 py-3">Article</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Date &amp; Read</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efede8]">
                  {journalArticles.map((art) => (
                    <tr key={art.slug} className="hover:bg-[#faf9f7]">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              art.imageUrl || "/images/shobdeal/cover-gallery.jpg"
                            }
                            alt={art.title}
                            className="h-12 w-16 object-cover border border-[#e6e4df] shrink-0"
                          />
                          <div className="max-w-md">
                            <p className="font-medium text-[#0a0a0a] line-clamp-1">
                              {art.title}
                            </p>
                            <p className="text-[11px] text-[#6d6b66] line-clamp-1">
                              /journal/{art.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-[#5c5c58]">
                        <p>{art.category}</p>
                        {art.subcategoryLabel && (
                          <p className="text-[11px] text-[#173530]">
                            ↳ {art.subcategoryLabel}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-[#5c5c58]">
                        <p>{art.date}</p>
                        <p className="text-[11px] text-[#6d6b66]">
                          {art.readTime}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 space-x-1">
                        <button
                          type="button"
                          onClick={() => handleToggleJournalPublish(art)}
                          className={`px-2 py-0.5 text-[10px] font-semibold uppercase cursor-pointer ${
                            art.published !== false
                              ? "bg-[#173530] text-white"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {art.published !== false ? "Published" : "Draft"}
                        </button>
                        {art.featured && (
                          <span className="bg-[#643940] text-white px-2 py-0.5 text-[10px]">
                            Featured
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                        {art.published !== false && (
                          <Link
                            href={`/journal/${art.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 border border-[#dcdad4] px-2.5 py-1.5 hover:border-[#0a0a0a]"
                          >
                            <ExternalLink className="h-3 w-3" /> View
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditJournal(art)}
                          className="inline-flex items-center gap-1 border border-[#dcdad4] px-2.5 py-1.5 hover:border-[#0a0a0a] cursor-pointer"
                        >
                          <Edit3 className="h-3 w-3" /> Edit
                        </button>
                        {art.id && (
                          <button
                            type="button"
                            onClick={() => handleDeleteJournal(art.id!)}
                            className="inline-flex items-center gap-1 border border-red-200 text-red-600 px-2.5 py-1.5 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: CORPORATE & CUSTOM INQUIRIES */}
        {activeTab === "inquiries" && (
          <div className="space-y-6">
            <div>
              <h1 className="font-serif text-3xl text-[#0a0a0a]">
                Corporate &amp; Custom Inquiries ({inquiries.length})
              </h1>
              <p className="text-xs text-[#6d6b66] mt-0.5">
                Track bulk gifting proposals and bespoke framing requests.
              </p>
            </div>

            <div className="space-y-4">
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="bg-white border border-[#e6e4df] p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] bg-[#173530] text-white px-2.5 py-0.5">
                        {inq.inquiryType}
                      </span>
                      <h3 className="text-base font-semibold text-[#0a0a0a] mt-2">
                        {inq.name}
                        {inq.company ? ` — ${inq.company}` : ""}
                      </h3>
                      <p className="text-xs text-[#5c5c58]">
                        {inq.phone} {inq.email ? `· ${inq.email}` : ""} · Qty:{" "}
                        {inq.quantity} · Budget: {inq.budgetRange}
                      </p>
                    </div>

                    <select
                      value={inq.status}
                      onChange={(e) =>
                        handleInquiryStatusChange(inq.id, e.target.value)
                      }
                      className="border border-[#dcdad4] bg-[#faf9f7] px-3 py-1.5 text-xs font-semibold uppercase"
                    >
                      {["new", "in_review", "quoted", "completed"].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="text-xs text-[#4a4945] bg-[#faf9f7] p-3.5 border border-[#efede8]">
                    {inq.details}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: CATEGORIES & SETTINGS */}
        {activeTab === "settings" && settings && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white border border-[#e6e4df] p-6 space-y-4">
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#173530] flex items-center gap-2">
                  <Tag className="h-4 w-4" /> Manage Categories
                </h2>
                <form onSubmit={handleCreateCategory} className="space-y-3">
                  <input
                    required
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="New category or sub-category name"
                    className="w-full border border-[#dcdad4] px-3 py-2 text-xs"
                  />
                  <select
                    value={newCatParent}
                    onChange={(e) => setNewCatParent(e.target.value)}
                    className="w-full border border-[#dcdad4] px-3 py-2 text-xs bg-white"
                  >
                    <option value="">
                      Main Category (No Parent)
                    </option>
                    {categories
                      .filter((c) => !c.parentSlug)
                      .map((mc) => (
                        <option key={mc.slug} value={mc.slug}>
                          Sub-category under: {mc.name}
                        </option>
                      ))}
                  </select>
                  <input
                    type="text"
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="Short description"
                    className="w-full border border-[#dcdad4] px-3 py-2 text-xs"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newCatImage}
                      onChange={(e) => setNewCatImage(e.target.value)}
                      placeholder="Category image URL"
                      className="flex-1 border border-[#dcdad4] px-3 py-2 text-xs"
                    />
                    <label className="inline-flex items-center gap-1.5 border border-[#173530] text-[#173530] px-3 py-2 text-xs font-semibold cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      {catUploading ? "..." : "Upload"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadCategoryImage}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#173530] text-white py-2.5 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
                  >
                    {newCatParent ? "Add Sub-Category" : "Add Main Category"}
                  </button>
                </form>

                <div className="divide-y divide-[#efede8] pt-2 max-h-[540px] overflow-y-auto pr-1">
                  {categories
                    .filter((c) => !c.parentSlug)
                    .map((mainCat) => {
                      const children = categories.filter(
                        (sub) => sub.parentSlug === mainCat.slug
                      );
                      return (
                        <div key={mainCat.id} className="py-3 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <div>
                              <p className="font-semibold text-[#0a0a0a]">
                                {mainCat.name}
                                {children.length > 0 && (
                                  <span className="ml-1.5 text-[10px] font-normal text-[#173530]">
                                    ({children.length} sub)
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-[#6d6b66]">
                                {mainCat.slug}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!token) return;
                                await api.adminDeleteCategory(token, mainCat.id);
                                showToast("Category removed");
                                await loadAll(token);
                              }}
                              className="text-red-600 hover:underline text-[11px] cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>

                          {children.length > 0 && (
                            <div className="pl-4 border-l-2 border-[#e6e4df] space-y-1.5">
                              {children.map((sub) => (
                                <div
                                  key={sub.id}
                                  className="flex items-center justify-between text-[11px] py-0.5"
                                >
                                  <div>
                                    <span className="font-medium text-[#242321]">
                                      {sub.name}
                                    </span>
                                    <span className="ml-1.5 text-[10px] text-[#6d6b66]">
                                      ({sub.slug})
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      if (!token) return;
                                      await api.adminDeleteCategory(
                                        token,
                                        sub.id
                                      );
                                      showToast("Sub-category removed");
                                      await loadAll(token);
                                    }}
                                    className="text-red-600 hover:underline text-[10px] cursor-pointer"
                                  >
                                    Delete
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleSaveSettings}
                className="bg-white border border-[#e6e4df] p-6 space-y-4"
              >
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#173530]">
                  Storefront &amp; Delivery Settings
                </h2>

                <div>
                  <label className="block text-xs text-[#5c5c58] mb-1">
                    Top Announcement Bar
                  </label>
                  <input
                    type="text"
                    value={settings.announcementText}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        announcementText: e.target.value,
                      })
                    }
                    className="w-full border border-[#dcdad4] px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#5c5c58] mb-1">
                    Customization Promo Strip
                  </label>
                  <input
                    type="text"
                    value={settings.promoStripText}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        promoStripText: e.target.value,
                      })
                    }
                    className="w-full border border-[#dcdad4] px-3 py-2 text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#5c5c58] mb-1">
                      WhatsApp Order Number
                    </label>
                    <input
                      type="text"
                      value={settings.whatsappNumber}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          whatsappNumber: e.target.value,
                        })
                      }
                      className="w-full border border-[#dcdad4] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5c5c58] mb-1">
                      Support Email
                    </label>
                    <input
                      type="email"
                      value={settings.supportEmail}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          supportEmail: e.target.value,
                        })
                      }
                      className="w-full border border-[#dcdad4] px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#5c5c58] mb-1">
                    Studio Address
                  </label>
                  <input
                    type="text"
                    value={settings.storeAddress}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        storeAddress: e.target.value,
                      })
                    }
                    className="w-full border border-[#dcdad4] px-3 py-2 text-xs"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-[#5c5c58] mb-1">
                      Dhaka Fee (৳)
                    </label>
                    <input
                      type="number"
                      value={settings.dhakaShippingFee}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          dhakaShippingFee: Number(e.target.value),
                        })
                      }
                      className="w-full border border-[#dcdad4] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5c5c58] mb-1">
                      Outside Dhaka (৳)
                    </label>
                    <input
                      type="number"
                      value={settings.outsideShippingFee}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          outsideShippingFee: Number(e.target.value),
                        })
                      }
                      className="w-full border border-[#dcdad4] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5c5c58] mb-1">
                      Gift Wrap Fee (৳)
                    </label>
                    <input
                      type="number"
                      value={settings.giftWrapFee}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          giftWrapFee: Number(e.target.value),
                        })
                      }
                      className="w-full border border-[#dcdad4] px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="bg-[#173530] text-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
                >
                  Save Settings
                </button>
              </form>

              <form
                onSubmit={handleChangePassword}
                className="mt-6 bg-white border border-[#e6e4df] p-6 space-y-4"
              >
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#173530]">
                  Admin Account &amp; Security
                </h2>
                <p className="text-[11px] text-[#5c5c58]">
                  Signed in as <strong>{user?.email}</strong>. Update your login
                  email or change the default password before handing over to
                  staff.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#5c5c58] mb-1">
                      Current Password *
                    </label>
                    <input
                      required
                      type="password"
                      value={secCurrentPass}
                      onChange={(e) => setSecCurrentPass(e.target.value)}
                      className="w-full border border-[#dcdad4] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5c5c58] mb-1">
                      New Admin Email (optional)
                    </label>
                    <input
                      type="email"
                      value={secEmail}
                      onChange={(e) => setSecEmail(e.target.value)}
                      placeholder={user?.email || "admin@shobdeal.bd"}
                      className="w-full border border-[#dcdad4] px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#5c5c58] mb-1">
                      New Password (min 6 chars) *
                    </label>
                    <input
                      required
                      minLength={6}
                      type="password"
                      value={secNewPass}
                      onChange={(e) => setSecNewPass(e.target.value)}
                      className="w-full border border-[#dcdad4] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5c5c58] mb-1">
                      Confirm New Password *
                    </label>
                    <input
                      required
                      minLength={6}
                      type="password"
                      value={secConfirmPass}
                      onChange={(e) => setSecConfirmPass(e.target.value)}
                      className="w-full border border-[#dcdad4] px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={secSaving}
                  className="bg-[#0a0a0a] text-white px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
                >
                  {secSaving ? "Updating..." : "Update Admin Password"}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Product Create / Edit Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl border border-[#e6e4df] shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#e6e4df]">
              <h2 className="font-serif text-2xl text-[#0a0a0a]">
                {editingProduct ? "Edit Edition" : "Create New Edition"}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-1 text-[#5c5c58] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[#5c5c58] mb-1">Title *</label>
                  <input
                    required
                    type="text"
                    value={pTitle}
                    onChange={(e) => setPTitle(e.target.value)}
                    className="w-full border border-[#dcdad4] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-[#5c5c58] mb-1">
                    Main Category *
                  </label>
                  <select
                    required
                    value={pCategory}
                    onChange={(e) => {
                      setPCategory(e.target.value);
                      setPSubcategory("");
                    }}
                    className="w-full border border-[#dcdad4] px-3 py-2 bg-white"
                  >
                    <option value="" disabled>
                      -- Select Main Category --
                    </option>
                    {categories
                      .filter((c) => !c.parentSlug)
                      .map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    {pCategory &&
                      !categories.some(
                        (c) => !c.parentSlug && c.slug === pCategory
                      ) && (
                        <option value={pCategory}>{pCategory}</option>
                      )}
                  </select>
                </div>
                <div>
                  <label className="block text-[#5c5c58] mb-1">
                    Sub-Category
                  </label>
                  <select
                    value={pSubcategory}
                    onChange={(e) => setPSubcategory(e.target.value)}
                    className="w-full border border-[#dcdad4] px-3 py-2 bg-white"
                  >
                    <option value="">-- Optional Sub-Category --</option>
                    {categories.some((c) => c.parentSlug === pCategory) && (
                      <optgroup label="Matching Sub-Categories">
                        {categories
                          .filter((c) => c.parentSlug === pCategory)
                          .map((sub) => (
                            <option key={sub.slug} value={sub.slug}>
                              {sub.name}
                            </option>
                          ))}
                      </optgroup>
                    )}
                    <optgroup label="All Sub-Categories">
                      {categories
                        .filter((c) => c.parentSlug && c.parentSlug !== pCategory)
                        .map((sub) => (
                          <option key={sub.slug} value={sub.slug}>
                            {sub.name} ({sub.parentSlug})
                          </option>
                        ))}
                    </optgroup>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[#5c5c58] mb-1">SKU</label>
                  <input
                    type="text"
                    value={pSKU}
                    onChange={(e) => setPSKU(e.target.value)}
                    placeholder="Auto if empty"
                    className="w-full border border-[#dcdad4] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-[#5c5c58] mb-1">
                    Base Price (৳) *
                  </label>
                  <input
                    required
                    type="number"
                    value={pBasePrice}
                    onChange={(e) => setPBasePrice(Number(e.target.value))}
                    className="w-full border border-[#dcdad4] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-[#5c5c58] mb-1">
                    Compare-At Price (৳)
                  </label>
                  <input
                    type="number"
                    value={pComparePrice}
                    onChange={(e) => setPComparePrice(Number(e.target.value))}
                    className="w-full border border-[#dcdad4] px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[#5c5c58] mb-1">
                    Slug (URL)
                  </label>
                  <input
                    type="text"
                    value={pSlug}
                    onChange={(e) => setPSlug(e.target.value)}
                    placeholder="Auto from title"
                    className="w-full border border-[#dcdad4] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-[#5c5c58] mb-1">Badge</label>
                  <input
                    type="text"
                    value={pBadge}
                    onChange={(e) => setPBadge(e.target.value)}
                    placeholder="Sale / Best Seller"
                    className="w-full border border-[#dcdad4] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-[#5c5c58] mb-1">Stock</label>
                  <input
                    type="number"
                    value={pStock}
                    onChange={(e) => setPStock(Number(e.target.value))}
                    className="w-full border border-[#dcdad4] px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#5c5c58] mb-1">Subtitle</label>
                <input
                  type="text"
                  value={pSubtitle}
                  onChange={(e) => setPSubtitle(e.target.value)}
                  className="w-full border border-[#dcdad4] px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-[#5c5c58] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={pDescription}
                  onChange={(e) => setPDescription(e.target.value)}
                  className="w-full border border-[#dcdad4] px-3 py-2"
                />
              </div>

              {/* Image URL + Multi-Photo Upload + Live Preview */}
              <div className="space-y-2.5">
                <label className="block text-[#5c5c58]">
                  Product Photos (URL, Studio Preset, or Upload to Cloud)
                </label>
                <div className="flex gap-2 items-center">
                  {pImageURL && (
                    <img
                      src={pImageURL}
                      alt="Primary preview"
                      className="h-10 w-10 object-cover border border-[#dcdad4] shrink-0 bg-[#faf9f7]"
                    />
                  )}
                  <input
                    type="text"
                    value={pImageURL}
                    onChange={(e) => setPImageURL(e.target.value)}
                    placeholder="Primary image URL"
                    className="flex-1 border border-[#dcdad4] px-3 py-2"
                  />
                  <label className="inline-flex items-center gap-1.5 border border-[#173530] text-[#173530] px-3 py-2 font-semibold cursor-pointer shrink-0">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Uploading..." : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleUploadFile}
                      className="hidden"
                    />
                  </label>
                </div>
                {pExtraImages.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {pExtraImages.map((img, i) => (
                      <div
                        key={`${img}-${i}`}
                        className="relative group border border-[#dcdad4] bg-[#faf9f7] p-1"
                      >
                        <img
                          src={img}
                          alt={`Gallery ${i + 2}`}
                          className="h-14 w-14 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setPExtraImages(pExtraImages.filter((_, idx) => idx !== i))
                          }
                          aria-label="Remove image"
                          className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-[#0a0a0a] text-white flex items-center justify-center text-[10px] cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <select
                  value={
                    LOCAL_GALLERY_CHOICES.includes(pImageURL) ? pImageURL : ""
                  }
                  onChange={(e) => {
                    if (e.target.value) setPImageURL(e.target.value);
                  }}
                  className="w-full border border-[#dcdad4] px-3 py-2 bg-[#faf9f7]"
                >
                  <option value="">-- Select a Studio Preset (optional) --</option>
                  {LOCAL_GALLERY_CHOICES.map((img) => (
                    <option key={img} value={img}>
                      Studio Asset: {img}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[#5c5c58] mb-1">
                  Finishes (comma-separated)
                </label>
                <input
                  type="text"
                  value={pFinishes}
                  onChange={(e) => setPFinishes(e.target.value)}
                  className="w-full border border-[#dcdad4] px-3 py-2"
                />
              </div>

              {/* Size Options */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[#5c5c58]">
                    Dimensions / Tier Pricing
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setPSizes([...pSizes, { label: "", price: pBasePrice }])
                    }
                    className="text-[#173530] font-semibold underline cursor-pointer"
                  >
                    + Add Size
                  </button>
                </div>
                {pSizes.map((sz, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      type="text"
                      value={sz.label}
                      onChange={(e) => {
                        const copy = [...pSizes];
                        copy[i].label = e.target.value;
                        setPSizes(copy);
                      }}
                      placeholder="e.g., 16×12 in"
                      className="flex-1 border border-[#dcdad4] px-3 py-1.5"
                    />
                    <input
                      type="number"
                      value={sz.price}
                      onChange={(e) => {
                        const copy = [...pSizes];
                        copy[i].price = Number(e.target.value);
                        setPSizes(copy);
                      }}
                      className="w-28 border border-[#dcdad4] px-3 py-1.5"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-[#5c5c58] mb-1">
                  Specifications (one per line)
                </label>
                <textarea
                  rows={2}
                  value={pSpecs}
                  onChange={(e) => setPSpecs(e.target.value)}
                  className="w-full border border-[#dcdad4] px-3 py-2"
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pFeatured}
                    onChange={(e) => setPFeatured(e.target.checked)}
                    className="accent-[#173530]"
                  />
                  Featured on Home
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pCustomizable}
                    onChange={(e) => setPCustomizable(e.target.checked)}
                    className="accent-[#173530]"
                  />
                  Customizable Note Field
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pActive}
                    onChange={(e) => setPActive(e.target.checked)}
                    className="accent-[#173530]"
                  />
                  Published (Active)
                </label>
              </div>

              <div className="pt-4 border-t border-[#efede8] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="border border-[#dcdad4] px-5 py-2.5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#173530] text-white px-6 py-2.5 font-semibold uppercase tracking-[0.16em] cursor-pointer"
                >
                  {editingProduct ? "Update Edition" : "Create Edition"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Journal Create / Edit Modal */}
      {journalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl border border-[#e6e4df] shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#e6e4df]">
              <h2 className="font-serif text-2xl text-[#0a0a0a]">
                {editingJournal ? "Edit Journal Article" : "Publish New Article"}
              </h2>
              <button
                type="button"
                onClick={() => setJournalModalOpen(false)}
                className="p-1 text-[#5c5c58] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveJournal} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#5c5c58] mb-1">
                    Article Title *
                  </label>
                  <input
                    required
                    type="text"
                    value={jTitle}
                    onChange={(e) => setJTitle(e.target.value)}
                    placeholder="e.g., How to Style Islamic Calligraphy in Living Spaces"
                    className="w-full border border-[#dcdad4] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-[#5c5c58] mb-1">
                    URL Slug (auto if empty)
                  </label>
                  <input
                    type="text"
                    value={jSlug}
                    onChange={(e) => setJSlug(e.target.value)}
                    placeholder="style-islamic-calligraphy"
                    className="w-full border border-[#dcdad4] px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[#5c5c58] mb-1">
                    Journal Category *
                  </label>
                  <select
                    value={jCategory}
                    onChange={(e) => setJCategory(e.target.value)}
                    className="w-full border border-[#dcdad4] px-3 py-2 bg-white"
                  >
                    {JOURNAL_CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#5c5c58] mb-1">
                    Sub-Category / Guide Label
                  </label>
                  <input
                    type="text"
                    value={jSubLabel}
                    onChange={(e) => setJSubLabel(e.target.value)}
                    placeholder="e.g., Frame Buying Guide"
                    className="w-full border border-[#dcdad4] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-[#5c5c58] mb-1">
                    Publish Date &amp; Read Time
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={jDate}
                      onChange={(e) => setJDate(e.target.value)}
                      placeholder="December 2026"
                      className="w-1/2 border border-[#dcdad4] px-2.5 py-2"
                    />
                    <input
                      type="text"
                      value={jReadTime}
                      onChange={(e) => setJReadTime(e.target.value)}
                      placeholder="4 min read"
                      className="w-1/2 border border-[#dcdad4] px-2.5 py-2"
                    />
                  </div>
                </div>
              </div>

              {/* Cover Image Upload */}
              <div className="space-y-2">
                <label className="block text-[#5c5c58]">
                  Cover Image (URL, Studio Preset, or Upload to Cloudinary)
                </label>
                <div className="flex gap-2 items-center">
                  {jImageURL && (
                    <img
                      src={jImageURL}
                      alt="Cover preview"
                      className="h-10 w-14 object-cover border border-[#dcdad4] shrink-0 bg-[#faf9f7]"
                    />
                  )}
                  <input
                    type="text"
                    value={jImageURL}
                    onChange={(e) => setJImageURL(e.target.value)}
                    className="flex-1 border border-[#dcdad4] px-3 py-2"
                  />
                  <label className="inline-flex items-center gap-1.5 border border-[#173530] text-[#173530] px-3 py-2 font-semibold cursor-pointer shrink-0">
                    <Upload className="h-3.5 w-3.5" />
                    {jUploading ? "Uploading..." : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadJournalImage}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[#5c5c58] mb-1">
                  Short Excerpt (shown on Home Page &amp; Journal cards)
                </label>
                <textarea
                  rows={2}
                  value={jExcerpt}
                  onChange={(e) => setJExcerpt(e.target.value)}
                  placeholder="1-2 concise sentences summarizing this article..."
                  className="w-full border border-[#dcdad4] px-3 py-2"
                />
              </div>

              {/* Dynamic Article Body Sections */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-[#5c5c58] font-medium">
                    Article Sections
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setJSections([...jSections, { heading: "", body: "" }])
                    }
                    className="text-[#173530] font-semibold underline cursor-pointer"
                  >
                    + Add Section
                  </button>
                </div>
                {jSections.map((sec, idx) => (
                  <div
                    key={idx}
                    className="border border-[#e6e4df] bg-[#faf9f7] p-3 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={sec.heading}
                        onChange={(e) => {
                          const copy = [...jSections];
                          copy[idx].heading = e.target.value;
                          setJSections(copy);
                        }}
                        placeholder={`Section ${idx + 1} Heading`}
                        className="flex-1 border border-[#dcdad4] bg-white px-3 py-1.5"
                      />
                      {jSections.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setJSections(
                              jSections.filter((_, i) => i !== idx)
                            )
                          }
                          className="text-red-600 text-[11px] hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <JournalRichEditor
                      value={sec.body}
                      onChange={(nextBody) => {
                        const copy = [...jSections];
                        copy[idx].body = nextBody;
                        setJSections(copy);
                      }}
                      placeholder="Write paragraph content... Supports Bold, Italic, Lists, Headings & exact spacing (or paste directly from Word/Docs)."
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-[#5c5c58] mb-1">
                  Linked Product Edition (Optional CTA at bottom of article)
                </label>
                <select
                  value={jRelatedProductSlug}
                  onChange={(e) => setJRelatedProductSlug(e.target.value)}
                  className="w-full border border-[#dcdad4] px-3 py-2 bg-white"
                >
                  <option value="">-- No linked product --</option>
                  {products.map((prod) => (
                    <option key={prod.slug} value={prod.slug}>
                      {prod.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={jPublished}
                    onChange={(e) => setJPublished(e.target.checked)}
                    className="accent-[#173530]"
                  />
                  Publish Live on Website
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={jFeatured}
                    onChange={(e) => setJFeatured(e.target.checked)}
                    className="accent-[#173530]"
                  />
                  Featured Story
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={jMostRead}
                    onChange={(e) => setJMostRead(e.target.checked)}
                    className="accent-[#173530]"
                  />
                  Show in Most Read
                </label>
              </div>

              <div className="pt-4 border-t border-[#efede8] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setJournalModalOpen(false)}
                  className="border border-[#dcdad4] px-5 py-2.5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#173530] text-white px-6 py-2.5 font-semibold uppercase tracking-[0.16em] cursor-pointer"
                >
                  {editingJournal
                    ? "Update Article"
                    : jPublished
                    ? "Publish Article"
                    : "Save Draft"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
