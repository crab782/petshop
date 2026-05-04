package service

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"petshop-go/internal/api/dto/response"
	"petshop-go/internal/cache"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"

	"gorm.io/gorm"
)

type PublicService struct {
	db               *gorm.DB
	serviceRepo      *repository.ServiceRepository
	productRepo       *repository.ProductRepository
	merchantRepo     *repository.MerchantRepository
	announcementRepo *repository.AnnouncementRepository
	reviewRepo       *repository.ReviewRepository
	redisClient      *cache.RedisClient
}

func NewPublicService(
	db *gorm.DB,
	serviceRepo *repository.ServiceRepository,
	productRepo *repository.ProductRepository,
	merchantRepo *repository.MerchantRepository,
	announcementRepo *repository.AnnouncementRepository,
	reviewRepo *repository.ReviewRepository,
	redisClient *cache.RedisClient,
) *PublicService {
	return &PublicService{
		db:               db,
		serviceRepo:      serviceRepo,
		productRepo:      productRepo,
		merchantRepo:    merchantRepo,
		announcementRepo: announcementRepo,
		reviewRepo:       reviewRepo,
		redisClient:      redisClient,
	}
}

func (s *PublicService) GetAllServices(ctx context.Context, page, pageSize int) (*response.ServiceListResponse, error) {
	cacheKey := cache.ServiceListKey()
	cached, err := s.redisClient.Get(ctx, cacheKey)
	if err == nil && cached != "" {
		var cachedResp response.ServiceListResponse
		if json.Unmarshal([]byte(cached), &cachedResp) == nil {
			return &cachedResp, nil
		}
	}

	p := &repository.Pagination{Page: page, PageSize: pageSize}
	services, total, err := s.serviceRepo.List(p)
	if err != nil {
		return nil, err
	}

	serviceResponses := make([]response.ServiceResponse, len(services))
	for i, svc := range services {
		serviceResponses[i] = toServiceResponse(&svc)
	}

	resp := &response.ServiceListResponse{
		Services: serviceResponses,
		Total:    total,
		Page:     page,
		PageSize: pageSize,
	}

	if data, err := json.Marshal(resp); err == nil {
		s.redisClient.Set(ctx, cacheKey, data, cache.CacheExpireMedium)
	}

	return resp, nil
}

func (s *PublicService) GetServiceByID(ctx context.Context, id uint) (*response.ServiceDetailResponse, error) {
	cacheKey := cache.ServiceKey(fmt.Sprintf("%d", id))
	cached, err := s.redisClient.Get(ctx, cacheKey)
	if err == nil && cached != "" {
		var cachedResp response.ServiceDetailResponse
		if json.Unmarshal([]byte(cached), &cachedResp) == nil {
			return &cachedResp, nil
		}
	}

	svc, err := s.serviceRepo.GetByID(id)
	if err != nil {
		return nil, err
	}

	merchant, _ := s.merchantRepo.GetByID(svc.MerchantID)

	resp := &response.ServiceDetailResponse{
		ServiceResponse: toServiceResponse(svc),
	}
	if merchant != nil {
		resp.MerchantName = merchant.Name
	}

	if data, err := json.Marshal(resp); err == nil {
		s.redisClient.Set(ctx, cacheKey, data, cache.CacheExpireMedium)
	}

	return resp, nil
}

func (s *PublicService) SearchServices(ctx context.Context, keyword string, page, pageSize int) (*response.ServiceListResponse, error) {
	p := &repository.Pagination{Page: page, PageSize: pageSize}
	var services []model.Service
	var total int64

	query := s.db.Model(&model.Service{})
	if keyword != "" {
		query = query.Where("name LIKE ? OR description LIKE ?", "%"+keyword+"%", "%"+keyword+"%")
	}
	query.Count(&total)
	query.Scopes(repository.Paginate(p)).Find(&services)

	serviceResponses := make([]response.ServiceResponse, len(services))
	for i, svc := range services {
		serviceResponses[i] = toServiceResponse(&svc)
	}

	return &response.ServiceListResponse{
		Services: serviceResponses,
		Total:    total,
		Page:     page,
		PageSize: pageSize,
	}, nil
}

func (s *PublicService) GetRecommendedServices(ctx context.Context, limit int) (*response.RecommendedServiceResponse, error) {
	p := &repository.Pagination{Page: 1, PageSize: limit}
	services, _, err := s.serviceRepo.List(p)
	if err != nil {
		return nil, err
	}

	serviceResponses := make([]response.ServiceResponse, len(services))
	for i, svc := range services {
		serviceResponses[i] = toServiceResponse(&svc)
	}

	return &response.RecommendedServiceResponse{
		Services: serviceResponses,
	}, nil
}

func (s *PublicService) GetProducts(ctx context.Context, page, pageSize int) (*response.ProductListResponse, error) {
	p := &repository.Pagination{Page: page, PageSize: pageSize}
	products, total, err := s.productRepo.List(p)
	if err != nil {
		return nil, err
	}

	productResponses := make([]response.ProductResponse, len(products))
	for i, prod := range products {
		productResponses[i] = toProductResponse(&prod)
	}

	return &response.ProductListResponse{
		Products: productResponses,
		Total:    total,
		Page:     page,
		PageSize: pageSize,
	}, nil
}

func (s *PublicService) GetProductByID(ctx context.Context, id uint) (*response.ProductDetailResponse, error) {
	prod, err := s.productRepo.GetByID(id)
	if err != nil {
		return nil, err
	}

	merchant, _ := s.merchantRepo.GetByID(prod.MerchantID)

	resp := &response.ProductDetailResponse{
		ProductResponse: toProductResponse(prod),
	}
	if merchant != nil {
		resp.MerchantName = merchant.Name
	}

	return resp, nil
}

func (s *PublicService) SearchProducts(ctx context.Context, keyword string, page, pageSize int) (*response.ProductListResponse, error) {
	p := &repository.Pagination{Page: page, PageSize: pageSize}
	var products []model.Product
	var total int64

	query := s.db.Model(&model.Product{})
	if keyword != "" {
		query = query.Where("name LIKE ? OR description LIKE ?", "%"+keyword+"%", "%"+keyword+"%")
	}
	query.Count(&total)
	query.Scopes(repository.Paginate(p)).Find(&products)

	productResponses := make([]response.ProductResponse, len(products))
	for i, prod := range products {
		productResponses[i] = toProductResponse(&prod)
	}

	return &response.ProductListResponse{
		Products: productResponses,
		Total:    total,
		Page:     page,
		PageSize: pageSize,
	}, nil
}

func (s *PublicService) GetProductReviews(ctx context.Context, productID uint, page, pageSize int) (*response.ProductReviewResponse, error) {
	p := &repository.Pagination{Page: page, PageSize: pageSize}
	reviews, total, err := s.reviewRepo.ListByServiceID(productID, p)
	if err != nil {
		return nil, err
	}

	reviewResponses := make([]response.ReviewResponse, len(reviews))
	for i, rev := range reviews {
		reviewResponses[i] = toReviewResponse(&rev)
	}

	return &response.ProductReviewResponse{
		Reviews:  reviewResponses,
		Total:    total,
		Page:     page,
		PageSize: pageSize,
	}, nil
}

func (s *PublicService) GetAllMerchants(ctx context.Context, page, pageSize int) (*response.MerchantListResponse, error) {
	p := &repository.Pagination{Page: page, PageSize: pageSize}
	merchants, total, err := s.merchantRepo.List(p)
	if err != nil {
		return nil, err
	}

	merchantResponses := make([]response.MerchantResponse, len(merchants))
	for i, m := range merchants {
		merchantResponses[i] = toMerchantResponse(&m)
	}

	return &response.MerchantListResponse{
		Merchants: merchantResponses,
		Total:     total,
		Page:      page,
		PageSize:  pageSize,
	}, nil
}

func (s *PublicService) GetMerchantByID(ctx context.Context, id uint) (*response.MerchantDetailResponse, error) {
	m, err := s.merchantRepo.GetByID(id)
	if err != nil {
		return nil, err
	}

	var serviceCount int64
	var productCount int64
	var reviewCount int64
	var avgRating float64

	s.db.Model(&model.Service{}).Where("merchant_id = ?", id).Count(&serviceCount)
	s.db.Model(&model.Product{}).Where("merchant_id = ?", id).Count(&productCount)
	s.db.Model(&model.Review{}).Where("merchant_id = ?", id).Count(&reviewCount)

	var result struct {
		Avg float64
	}
	s.db.Model(&model.Review{}).Where("merchant_id = ?", id).Select("AVG(rating) as avg").Scan(&result)
	avgRating = result.Avg

	return &response.MerchantDetailResponse{
		MerchantResponse: toMerchantResponse(m),
		ServiceCount:      serviceCount,
		ProductCount:      productCount,
		ReviewCount:       reviewCount,
		AverageRating:     avgRating,
	}, nil
}

func (s *PublicService) SearchMerchants(ctx context.Context, keyword string, page, pageSize int) (*response.MerchantListResponse, error) {
	p := &repository.Pagination{Page: page, PageSize: pageSize}
	var merchants []model.Merchant
	var total int64

	query := s.db.Model(&model.Merchant{})
	if keyword != "" {
		query = query.Where("name LIKE ? OR description LIKE ?", "%"+keyword+"%", "%"+keyword+"%")
	}
	query.Count(&total)
	query.Scopes(repository.Paginate(p)).Find(&merchants)

	merchantResponses := make([]response.MerchantResponse, len(merchants))
	for i, m := range merchants {
		merchantResponses[i] = toMerchantResponse(&m)
	}

	return &response.MerchantListResponse{
		Merchants: merchantResponses,
		Total:     total,
		Page:      page,
		PageSize:  pageSize,
	}, nil
}

func (s *PublicService) GetMerchantServices(ctx context.Context, merchantID uint, page, pageSize int) (*response.MerchantServicesResponse, error) {
	p := &repository.Pagination{Page: page, PageSize: pageSize}
	services, total, err := s.serviceRepo.ListByMerchantID(merchantID, p)
	if err != nil {
		return nil, err
	}

	serviceResponses := make([]response.ServiceResponse, len(services))
	for i, svc := range services {
		serviceResponses[i] = toServiceResponse(&svc)
	}

	return &response.MerchantServicesResponse{
		Services: serviceResponses,
		Total:    total,
		Page:     page,
		PageSize: pageSize,
	}, nil
}

func (s *PublicService) GetMerchantProducts(ctx context.Context, merchantID uint, page, pageSize int) (*response.MerchantProductsResponse, error) {
	p := &repository.Pagination{Page: page, PageSize: pageSize}
	products, total, err := s.productRepo.ListByMerchantID(merchantID, p)
	if err != nil {
		return nil, err
	}

	productResponses := make([]response.ProductResponse, len(products))
	for i, prod := range products {
		productResponses[i] = toProductResponse(&prod)
	}

	return &response.MerchantProductsResponse{
		Products: productResponses,
		Total:    total,
		Page:     page,
		PageSize: pageSize,
	}, nil
}

func (s *PublicService) GetMerchantReviews(ctx context.Context, merchantID uint, page, pageSize int) (*response.MerchantReviewsResponse, error) {
	p := &repository.Pagination{Page: page, PageSize: pageSize}
	reviews, total, err := s.reviewRepo.ListByMerchantID(merchantID, p)
	if err != nil {
		return nil, err
	}

	reviewResponses := make([]response.ReviewResponse, len(reviews))
	for i, rev := range reviews {
		reviewResponses[i] = toReviewResponse(&rev)
	}

	return &response.MerchantReviewsResponse{
		Reviews:  reviewResponses,
		Total:    total,
		Page:     page,
		PageSize: pageSize,
	}, nil
}

func (s *PublicService) GetAvailableSlots(ctx context.Context, merchantID uint, date string) (*response.AvailableSlotsResponse, error) {
	slots := []string{
		"09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00",
	}

	startHour := 9
	endHour := 20

	bookedSlots := []string{}
	var appointments []model.Appointment
	s.db.Where("merchant_id = ? AND DATE(appointment_time) = ? AND status != ?", merchantID, date, 3).Find(&appointments)
	for _, appt := range appointments {
		slot := appt.AppointmentTime.Format("15:04")
		bookedSlots = append(bookedSlots, slot)
	}

	availableSlots := []string{}
	for i := startHour; i <= endHour; i++ {
		slot := fmt.Sprintf("%02d:00", i)
		isBooked := false
		for _, booked := range bookedSlots {
			if booked == slot {
				isBooked = true
				break
			}
		}
		if !isBooked {
			availableSlots = append(availableSlots, slot)
		}
	}

	return &response.AvailableSlotsResponse{
		Date:  date,
		Slots: availableSlots,
	}, nil
}

func (s *PublicService) GetAnnouncements(ctx context.Context, page, pageSize int) ([]model.Announcement, int64, error) {
	p := &repository.Pagination{Page: page, PageSize: pageSize}
	return s.announcementRepo.ListByStatus(1, p)
}

func (s *PublicService) GetAnnouncementByID(ctx context.Context, id uint) (*model.Announcement, error) {
	return s.announcementRepo.GetByID(id)
}

func toServiceResponse(svc *model.Service) response.ServiceResponse {
	return response.ServiceResponse{
		ID:          svc.ID,
		MerchantID:  svc.MerchantID,
		Name:        svc.Name,
		Description: svc.Description,
		Price:       svc.Price,
		Duration:    svc.Duration,
		Image:       svc.Image,
		CategoryID:  svc.CategoryID,
		Status:      svc.Status,
	}
}

func toProductResponse(prod *model.Product) response.ProductResponse {
	return response.ProductResponse{
		ID:          prod.ID,
		MerchantID:  prod.MerchantID,
		CategoryID:  prod.CategoryID,
		Name:        prod.Name,
		Description: prod.Description,
		Price:       prod.Price,
		Stock:       prod.Stock,
		Image:       prod.Image,
		Status:      prod.Status,
	}
}

func toMerchantResponse(m *model.Merchant) response.MerchantResponse {
	return response.MerchantResponse{
		ID:            m.ID,
		Name:          m.Name,
		ContactPerson: m.ContactPerson,
		Phone:         m.Phone,
		Email:         m.Email,
		Address:       m.Address,
		Logo:          m.Logo,
		Status:        m.Status,
		Description:   m.Description,
	}
}

func toReviewResponse(rev *model.Review) response.ReviewResponse {
	return response.ReviewResponse{
		ID:            rev.ID,
		UserID:        rev.UserID,
		MerchantID:    rev.MerchantID,
		ServiceID:     rev.ServiceID,
		AppointmentID: rev.AppointmentID,
		ProductID:     rev.ProductID,
		Rating:        rev.Rating,
		Comment:       rev.Comment,
		Reply:         rev.Reply,
		Images:        rev.Images,
		CreatedAt:     rev.CreatedAt.Format(time.RFC3339),
	}
}
