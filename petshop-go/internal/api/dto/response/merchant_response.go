package response

import (
	"time"

	"petshop-go/internal/model"
)

type MerchantProfileResponse struct {
	ID           uint      `json:"id"`
	Name         string    `json:"name"`
	ContactPerson string    `json:"contact_person"`
	Phone        string    `json:"phone"`
	Email        string    `json:"email"`
	Address      string    `json:"address"`
	Logo         string    `json:"logo"`
	Status       int       `json:"status"`
	Description  string    `json:"description"`
	CreatedAt    time.Time `json:"created_at"`
}

type MerchantInfoResponse struct {
	ID           uint   `json:"id"`
	Name         string `json:"name"`
	ContactPerson string `json:"contact_person"`
	Phone        string `json:"phone"`
	Email        string `json:"email"`
	Address      string `json:"address"`
	Logo         string `json:"logo"`
	Status       int    `json:"status"`
	Description  string `json:"description"`
}

type MerchantUpdateRequest struct {
	Name          string `json:"name" binding:"required,min=1,max=100"`
	ContactPerson string `json:"contact_person" binding:"max=50"`
	Phone         string `json:"phone" binding:"max=20"`
	Email         string `json:"email" binding:"max=100"`
	Address       string `json:"address" binding:"max=500"`
	Logo          string `json:"logo" binding:"max=500"`
	Description   string `json:"description"`
}

type ServiceResponse struct {
	ID          uint      `json:"id"`
	MerchantID  uint      `json:"merchant_id"`
	Name        string    `json:"name"`
	Description string    `json:"description"`
	Price       float64   `json:"price"`
	Duration    int       `json:"duration"`
	Image       string    `json:"image"`
	CategoryID  uint      `json:"category_id"`
	Status      int       `json:"status"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type ProductResponse struct {
	ID          uint      `json:"id"`
	MerchantID  uint      `json:"merchant_id"`
	CategoryID  uint      `json:"category_id"`
	Name        string    `json:"name"`
	Description string    `json:"description"`
	Price       float64   `json:"price"`
	Stock       int       `json:"stock"`
	Image       string    `json:"image"`
	Status      int       `json:"status"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type AppointmentResponse struct {
	ID              uint      `json:"id"`
	UserID          uint      `json:"user_id"`
	MerchantID      uint      `json:"merchant_id"`
	ServiceID       uint      `json:"service_id"`
	PetID           uint      `json:"pet_id"`
	AppointmentTime time.Time `json:"appointment_time"`
	Status          int       `json:"status"`
	TotalPrice      float64   `json:"total_price"`
	Notes           string    `json:"notes"`
	CreatedAt       time.Time `json:"created_at"`
}

type ProductOrderResponse struct {
	ID               uint      `json:"id"`
	UserID           uint      `json:"user_id"`
	MerchantID       uint      `json:"merchant_id"`
	TotalPrice       float64   `json:"total_price"`
	Status           int       `json:"status"`
	ShippingAddress  string    `json:"shipping_address"`
	LogisticsCompany string    `json:"logistics_company"`
	TrackingNumber   string    `json:"tracking_number"`
	CreatedAt        time.Time `json:"created_at"`
	UpdatedAt        time.Time `json:"updated_at"`
}

type ReviewResponse struct {
	ID            uint      `json:"id"`
	UserID        uint      `json:"user_id"`
	MerchantID    uint      `json:"merchant_id"`
	ServiceID     uint      `json:"service_id"`
	AppointmentID uint      `json:"appointment_id"`
	ProductID     uint      `json:"product_id"`
	Rating        int       `json:"rating"`
	Comment       string    `json:"comment"`
	Reply         string    `json:"reply"`
	Images        string    `json:"images"`
	CreatedAt     time.Time `json:"created_at"`
}

type CategoryResponse struct {
	ID        uint      `json:"id"`
	MerchantID uint     `json:"merchant_id"`
	Name      string    `json:"name"`
	ParentID  uint      `json:"parent_id"`
	SortOrder int       `json:"sort_order"`
	Status    int       `json:"status"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type PaginatedResponse struct {
	Items      interface{} `json:"items"`
	Total      int64       `json:"total"`
	Page       int         `json:"page"`
	PageSize   int         `json:"page_size"`
	TotalPages int         `json:"total_pages"`
}

func ToMerchantProfileResponse(m *model.Merchant) *MerchantProfileResponse {
	return &MerchantProfileResponse{
		ID:           m.ID,
		Name:         m.Name,
		ContactPerson: m.ContactPerson,
		Phone:        m.Phone,
		Email:        m.Email,
		Address:      m.Address,
		Logo:         m.Logo,
		Status:       m.Status,
		Description:  m.Description,
		CreatedAt:    m.CreatedAt,
	}
}

func ToMerchantInfoResponse(m *model.Merchant) *MerchantInfoResponse {
	return &MerchantInfoResponse{
		ID:           m.ID,
		Name:         m.Name,
		ContactPerson: m.ContactPerson,
		Phone:        m.Phone,
		Email:        m.Email,
		Address:      m.Address,
		Logo:         m.Logo,
		Status:       m.Status,
		Description:  m.Description,
	}
}

func ToServiceResponse(s *model.Service) *ServiceResponse {
	return &ServiceResponse{
		ID:          s.ID,
		MerchantID:  s.MerchantID,
		Name:        s.Name,
		Description: s.Description,
		Price:       s.Price,
		Duration:    s.Duration,
		Image:       s.Image,
		CategoryID:  s.CategoryID,
		Status:      s.Status,
		CreatedAt:   s.CreatedAt,
		UpdatedAt:   s.UpdatedAt,
	}
}

func ToProductResponse(p *model.Product) *ProductResponse {
	return &ProductResponse{
		ID:          p.ID,
		MerchantID:  p.MerchantID,
		CategoryID:  p.CategoryID,
		Name:        p.Name,
		Description: p.Description,
		Price:       p.Price,
		Stock:       p.Stock,
		Image:       p.Image,
		Status:      p.Status,
		CreatedAt:   p.CreatedAt,
		UpdatedAt:   p.UpdatedAt,
	}
}

func ToAppointmentResponse(a *model.Appointment) *AppointmentResponse {
	return &AppointmentResponse{
		ID:              a.ID,
		UserID:          a.UserID,
		MerchantID:      a.MerchantID,
		ServiceID:       a.ServiceID,
		PetID:           a.PetID,
		AppointmentTime: a.AppointmentTime,
		Status:          a.Status,
		TotalPrice:      a.TotalPrice,
		Notes:           a.Notes,
		CreatedAt:       a.CreatedAt,
	}
}

func ToProductOrderResponse(o *model.ProductOrder) *ProductOrderResponse {
	return &ProductOrderResponse{
		ID:               o.ID,
		UserID:           o.UserID,
		MerchantID:       o.MerchantID,
		TotalPrice:       o.TotalPrice,
		Status:           o.Status,
		ShippingAddress:  o.ShippingAddress,
		LogisticsCompany: o.LogisticsCompany,
		TrackingNumber:   o.TrackingNumber,
		CreatedAt:        o.CreatedAt,
		UpdatedAt:        o.UpdatedAt,
	}
}

func ToReviewResponse(r *model.Review) *ReviewResponse {
	return &ReviewResponse{
		ID:            r.ID,
		UserID:        r.UserID,
		MerchantID:    r.MerchantID,
		ServiceID:     r.ServiceID,
		AppointmentID: r.AppointmentID,
		ProductID:     r.ProductID,
		Rating:        r.Rating,
		Comment:       r.Comment,
		Reply:         r.Reply,
		Images:        r.Images,
		CreatedAt:     r.CreatedAt,
	}
}

func ToCategoryResponse(c *model.Category) *CategoryResponse {
	return &CategoryResponse{
		ID:        c.ID,
		MerchantID: c.MerchantID,
		Name:      c.Name,
		ParentID:  c.ParentID,
		SortOrder: c.SortOrder,
		Status:    c.Status,
		CreatedAt: c.CreatedAt,
		UpdatedAt: c.UpdatedAt,
	}
}

func ToPaginatedResponse(items interface{}, total int64, page, pageSize int) *PaginatedResponse {
	totalPages := int(total) / pageSize
	if int(total)%pageSize > 0 {
		totalPages++
	}
	return &PaginatedResponse{
		Items:      items,
		Total:      total,
		Page:       page,
		PageSize:   pageSize,
		TotalPages: totalPages,
	}
}
