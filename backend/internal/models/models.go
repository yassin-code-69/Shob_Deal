package models

type Category struct {
	ID          int64  `json:"id"`
	Name        string `json:"name"`
	Slug        string `json:"slug"`
	ParentSlug  string `json:"parentSlug"`
	Description string `json:"description"`
	ImageURL    string `json:"imageUrl"`
	SortOrder   int    `json:"sortOrder"`
	CreatedAt   string `json:"createdAt"`
}

type SizeOption struct {
	Label string `json:"label"`
	Price int    `json:"price"`
}

type Product struct {
	ID              int64        `json:"id"`
	Title           string       `json:"title"`
	Slug            string       `json:"slug"`
	SKU             string       `json:"sku"`
	CategorySlug    string       `json:"categorySlug"`
	CategoryName    string       `json:"categoryName,omitempty"`
	SubcategorySlug string       `json:"subcategorySlug"`
	SubcategoryName string       `json:"subcategoryName,omitempty"`
	Subtitle        string       `json:"subtitle"`
	Description    string       `json:"description"`
	BasePrice      int          `json:"basePrice"`
	CompareAtPrice int          `json:"compareAtPrice"`
	Badge          string       `json:"badge"`
	Images         []string     `json:"images"`
	Finishes       []string     `json:"finishes"`
	Sizes          []SizeOption `json:"sizes"`
	Specs          []string     `json:"specs"`
	Stock          int          `json:"stock"`
	IsFeatured     bool         `json:"isFeatured"`
	IsCustomizable bool         `json:"isCustomizable"`
	IsActive       bool         `json:"isActive"`
	CreatedAt      string       `json:"createdAt"`
	UpdatedAt      string       `json:"updatedAt"`
}

type OrderItem struct {
	ID          int64  `json:"id"`
	OrderID     int64  `json:"orderId"`
	ProductID   int64  `json:"productId"`
	ProductSlug string `json:"productSlug"`
	Title       string `json:"title"`
	ImageURL    string `json:"imageUrl"`
	Finish      string `json:"finish"`
	SizeLabel   string `json:"sizeLabel"`
	UnitPrice   int    `json:"unitPrice"`
	Quantity    int    `json:"quantity"`
	CustomNote  string `json:"customNote"`
}

type Order struct {
	ID            int64       `json:"id"`
	OrderCode     string      `json:"orderCode"`
	CustomerName  string      `json:"customerName"`
	CustomerPhone string      `json:"customerPhone"`
	CustomerEmail string      `json:"customerEmail"`
	Address       string      `json:"address"`
	City          string      `json:"city"`
	DeliveryZone  string      `json:"deliveryZone"`
	PaymentMethod string      `json:"paymentMethod"`
	IsGift        bool        `json:"isGift"`
	GiftWrapColor string      `json:"giftWrapColor"`
	GiftOccasion  string      `json:"giftOccasion"`
	GiftMessage   string      `json:"giftMessage"`
	HidePrice     bool        `json:"hidePrice"`
	Subtotal      int         `json:"subtotal"`
	GiftWrapFee   int         `json:"giftWrapFee"`
	ShippingFee   int         `json:"shippingFee"`
	Total         int         `json:"total"`
	Status        string      `json:"status"`
	Notes         string      `json:"notes"`
	Items         []OrderItem `json:"items"`
	CreatedAt     string      `json:"createdAt"`
	UpdatedAt     string      `json:"updatedAt"`
}

type CustomInquiry struct {
	ID           int64  `json:"id"`
	Name         string `json:"name"`
	Company      string `json:"company"`
	Phone        string `json:"phone"`
	Email        string `json:"email"`
	InquiryType  string `json:"inquiryType"`
	Quantity     string `json:"quantity"`
	BudgetRange  string `json:"budgetRange"`
	Details      string `json:"details"`
	Status       string `json:"status"`
	CreatedAt    string `json:"createdAt"`
}

type StoreSettings struct {
	BrandName         string `json:"brandName"`
	AnnouncementText  string `json:"announcementText"`
	PromoStripText    string `json:"promoStripText"`
	WhatsAppNumber    string `json:"whatsappNumber"`
	SupportEmail      string `json:"supportEmail"`
	StoreAddress      string `json:"storeAddress"`
	DhakaShippingFee  int    `json:"dhakaShippingFee"`
	OutsideShippingFee int   `json:"outsideShippingFee"`
	GiftWrapFee       int    `json:"giftWrapFee"`
}

type AdminUser struct {
	ID    int64  `json:"id"`
	Email string `json:"email"`
	Name  string `json:"name"`
	Role  string `json:"role"`
}

type DashboardStats struct {
	TotalRevenue      int            `json:"totalRevenue"`
	TotalOrders       int            `json:"totalOrders"`
	PendingOrders     int            `json:"pendingOrders"`
	TotalProducts     int            `json:"totalProducts"`
	LowStockProducts  int            `json:"lowStockProducts"`
	OpenInquiries     int            `json:"openInquiries"`
	GiftOrdersCount   int            `json:"giftOrdersCount"`
	StatusBreakdown   map[string]int `json:"statusBreakdown"`
	RecentOrders      []Order        `json:"recentOrders"`
}

type JournalSection struct {
	Heading string `json:"heading"`
	Body    string `json:"body"`
}

type JournalArticle struct {
	ID                 int64            `json:"id"`
	Slug               string           `json:"slug"`
	Title              string           `json:"title"`
	Category           string           `json:"category"`
	SubcategoryLabel   string           `json:"subcategoryLabel"`
	Date               string           `json:"date"`
	ReadTime           string           `json:"readTime"`
	Excerpt            string           `json:"excerpt"`
	ImageURL           string           `json:"imageUrl"`
	RelatedProductSlug string           `json:"relatedProductSlug,omitempty"`
	Featured           bool             `json:"featured"`
	MostRead           bool             `json:"mostRead"`
	Published          bool             `json:"published"`
	Sections           []JournalSection `json:"sections"`
	CreatedAt          string           `json:"createdAt,omitempty"`
	UpdatedAt          string           `json:"updatedAt,omitempty"`
}
