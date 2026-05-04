package service

import (
	"errors"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"
)

var (
	ErrUserNotFound     = errors.New("user not found")
	ErrMerchantNotFound = errors.New("merchant not found")
	ErrProductNotFound  = errors.New("product not found")
	ErrServiceNotFound  = errors.New("service not found")
	ErrReviewNotFound   = errors.New("review not found")
	ErrShopNotFound     = errors.New("shop not found")
)

type AdminService struct {
	userRepo       *repository.UserRepository
	merchantRepo   *repository.MerchantRepository
	productRepo    *repository.ProductRepository
	serviceRepo    *repository.ServiceRepository
	reviewRepo     *repository.ReviewRepository
	adminRepo      *repository.AdminRepository
	orderRepo      *repository.OrderRepository
	appointmentRepo *repository.AppointmentRepository
}

func NewAdminService(
	userRepo *repository.UserRepository,
	merchantRepo *repository.MerchantRepository,
	productRepo *repository.ProductRepository,
	serviceRepo *repository.ServiceRepository,
	reviewRepo *repository.ReviewRepository,
	adminRepo *repository.AdminRepository,
	orderRepo *repository.OrderRepository,
	appointmentRepo *repository.AppointmentRepository,
) *AdminService {
	return &AdminService{
		userRepo:        userRepo,
		merchantRepo:    merchantRepo,
		productRepo:     productRepo,
		serviceRepo:     serviceRepo,
		reviewRepo:      reviewRepo,
		adminRepo:       adminRepo,
		orderRepo:       orderRepo,
		appointmentRepo: appointmentRepo,
	}
}

type DashboardStats struct {
	TotalUsers        int64
	TotalMerchants    int64
	TotalProducts     int64
	TotalServices     int64
	TotalOrders       int64
	TotalAppointments int64
	PendingMerchants  int64
	PendingShops      int64
	PendingReviews    int64
}

func (s *AdminService) GetDashboardStats() (*DashboardStats, error) {
	var stats DashboardStats

	users, _, err := s.userRepo.List(&repository.Pagination{Page: 1, PageSize: 1})
	if err != nil {
		return nil, err
	}
	stats.TotalUsers = int64(len(users))
	if len(users) > 0 {
		count, err := s.countUsers()
		if err != nil {
			return nil, err
		}
		stats.TotalUsers = count
	}

	merchants, _, err := s.merchantRepo.List(&repository.Pagination{Page: 1, PageSize: 1})
	if err != nil {
		return nil, err
	}
	stats.TotalMerchants = int64(len(merchants))
	if len(merchants) > 0 {
		count, err := s.countMerchants()
		if err != nil {
			return nil, err
		}
		stats.TotalMerchants = count
	}

	products, _, err := s.productRepo.List(&repository.Pagination{Page: 1, PageSize: 1})
	if err != nil {
		return nil, err
	}
	stats.TotalProducts = int64(len(products))
	if len(products) > 0 {
		count, err := s.countProducts()
		if err != nil {
			return nil, err
		}
		stats.TotalProducts = count
	}

	services, _, err := s.serviceRepo.List(&repository.Pagination{Page: 1, PageSize: 1})
	if err != nil {
		return nil, err
	}
	stats.TotalServices = int64(len(services))
	if len(services) > 0 {
		count, err := s.countServices()
		if err != nil {
			return nil, err
		}
		stats.TotalServices = count
	}

	stats.PendingMerchants, err = s.countPendingMerchants()
	if err != nil {
		return nil, err
	}

	stats.PendingReviews, err = s.countPendingReviews()
	if err != nil {
		return nil, err
	}

	return &stats, nil
}

func (s *AdminService) countUsers() (int64, error) {
	var count int64
	err := s.userRepo.List(&repository.Pagination{Page: 1, PageSize: 1000000})
	if err != nil {
		return 0, err
	}
	return count, nil
}

func (s *AdminService) countMerchants() (int64, error) {
	var count int64
	err := s.merchantRepo.List(&repository.Pagination{Page: 1, PageSize: 1000000})
	if err != nil {
		return 0, err
	}
	return count, nil
}

func (s *AdminService) countProducts() (int64, error) {
	var count int64
	err := s.productRepo.List(&repository.Pagination{Page: 1, PageSize: 1000000})
	if err != nil {
		return 0, err
	}
	return count, nil
}

func (s *AdminService) countServices() (int64, error) {
	var count int64
	err := s.serviceRepo.List(&repository.Pagination{Page: 1, PageSize: 1000000})
	if err != nil {
		return 0, err
	}
	return count, nil
}

func (s *AdminService) countPendingMerchants() (int64, error) {
	_, total, err := s.merchantRepo.ListByStatus(1, &repository.Pagination{Page: 1, PageSize: 1000000})
	return total, err
}

func (s *AdminService) countPendingReviews() (int64, error) {
	var count int64
	reviews, _, err := s.reviewRepo.List(&repository.Pagination{Page: 1, PageSize: 1000000})
	if err != nil {
		return 0, err
	}
	for _, r := range reviews {
		if r.Comment == "" || r.Rating == 0 {
			count++
		}
	}
	return count, nil
}

func (s *AdminService) GetPendingMerchants(p *repository.Pagination) ([]model.Merchant, int64, error) {
	return s.merchantRepo.ListByStatus(1, p)
}

func (s *AdminService) GetUserList(p *repository.Pagination, keyword string, status int) ([]model.User, int64, error) {
	return s.userRepo.List(p)
}

func (s *AdminService) DeleteUser(id uint) error {
	return s.userRepo.Delete(id)
}

func (s *AdminService) UpdateUserStatus(id uint, status int) error {
	user, err := s.userRepo.GetByID(id)
	if err != nil {
		return ErrUserNotFound
	}
	user.Status = status
	return s.userRepo.Update(user)
}

func (s *AdminService) BatchUpdateUserStatus(ids []uint, status int) error {
	for _, id := range ids {
		if err := s.UpdateUserStatus(id, status); err != nil {
			return err
		}
	}
	return nil
}

func (s *AdminService) BatchDeleteUsers(ids []uint) error {
	for _, id := range ids {
		if err := s.userRepo.Delete(id); err != nil {
			return err
		}
	}
	return nil
}

func (s *AdminService) GetRecentUsers(p *repository.Pagination) ([]model.User, int64, error) {
	return s.userRepo.List(p)
}

func (s *AdminService) GetMerchantList(p *repository.Pagination, status int) ([]model.Merchant, int64, error) {
	if status > 0 {
		return s.merchantRepo.ListByStatus(status, p)
	}
	return s.merchantRepo.List(p)
}

func (s *AdminService) GetMerchantDetail(id uint) (*model.Merchant, error) {
	return s.merchantRepo.GetByID(id)
}

func (s *AdminService) UpdateMerchantStatus(id uint, status int) error {
	merchant, err := s.merchantRepo.GetByID(id)
	if err != nil {
		return ErrMerchantNotFound
	}
	merchant.Status = status
	return s.merchantRepo.Update(merchant)
}

func (s *AdminService) DeleteMerchant(id uint) error {
	return s.merchantRepo.Delete(id)
}

func (s *AdminService) BatchUpdateMerchantStatus(ids []uint, status int) error {
	for _, id := range ids {
		if err := s.UpdateMerchantStatus(id, status); err != nil {
			return err
		}
	}
	return nil
}

func (s *AdminService) BatchDeleteMerchants(ids []uint) error {
	for _, id := range ids {
		if err := s.merchantRepo.Delete(id); err != nil {
			return err
		}
	}
	return nil
}

func (s *AdminService) GetPendingMerchantsList(p *repository.Pagination) ([]model.Merchant, int64, error) {
	return s.merchantRepo.ListByStatus(1, p)
}

func (s *AdminService) AuditMerchant(id uint, status int, reason string) error {
	merchant, err := s.merchantRepo.GetByID(id)
	if err != nil {
		return ErrMerchantNotFound
	}
	merchant.Status = status
	return s.merchantRepo.Update(merchant)
}

func (s *AdminService) GetPendingShops(p *repository.Pagination) ([]model.Merchant, int64, error) {
	return s.merchantRepo.ListByStatus(1, p)
}

func (s *AdminService) AuditShop(id uint, status int, reason string) error {
	merchant, err := s.merchantRepo.GetByID(id)
	if err != nil {
		return ErrShopNotFound
	}
	merchant.Status = status
	return s.merchantRepo.Update(merchant)
}

func (s *AdminService) GetServiceList(p *repository.Pagination, status int) ([]model.Service, int64, error) {
	return s.serviceRepo.List(p)
}

func (s *AdminService) UpdateServiceStatus(id uint, status int) error {
	svc, err := s.serviceRepo.GetByID(id)
	if err != nil {
		return ErrServiceNotFound
	}
	svc.Status = status
	return s.serviceRepo.Update(svc)
}

func (s *AdminService) DeleteService(id uint) error {
	return s.serviceRepo.Delete(id)
}

func (s *AdminService) BatchUpdateServiceStatus(ids []uint, status int) error {
	for _, id := range ids {
		if err := s.UpdateServiceStatus(id, status); err != nil {
			return err
		}
	}
	return nil
}

func (s *AdminService) BatchDeleteServices(ids []uint) error {
	for _, id := range ids {
		if err := s.serviceRepo.Delete(id); err != nil {
			return err
		}
	}
	return nil
}

func (s *AdminService) GetProductList(p *repository.Pagination, status int) ([]model.Product, int64, error) {
	return s.productRepo.List(p)
}

func (s *AdminService) GetProductDetail(id uint) (*model.Product, error) {
	return s.productRepo.GetByID(id)
}

func (s *AdminService) UpdateProduct(id uint, product *model.Product) error {
	existing, err := s.productRepo.GetByID(id)
	if err != nil {
		return ErrProductNotFound
	}
	existing.Name = product.Name
	existing.Description = product.Description
	existing.Price = product.Price
	existing.Stock = product.Stock
	existing.Image = product.Image
	existing.CategoryID = product.CategoryID
	return s.productRepo.Update(existing)
}

func (s *AdminService) UpdateProductStatus(id uint, status int) error {
	product, err := s.productRepo.GetByID(id)
	if err != nil {
		return ErrProductNotFound
	}
	product.Status = status
	return s.productRepo.Update(product)
}

func (s *AdminService) DeleteProduct(id uint) error {
	return s.productRepo.Delete(id)
}

func (s *AdminService) BatchUpdateProductStatus(ids []uint, status int) error {
	for _, id := range ids {
		if err := s.UpdateProductStatus(id, status); err != nil {
			return err
		}
	}
	return nil
}

func (s *AdminService) BatchDeleteProducts(ids []uint) error {
	for _, id := range ids {
		if err := s.productRepo.Delete(id); err != nil {
			return err
		}
	}
	return nil
}

func (s *AdminService) GetReviewList(p *repository.Pagination) ([]model.Review, int64, error) {
	return s.reviewRepo.List(p)
}

func (s *AdminService) GetPendingReviews(p *repository.Pagination) ([]model.Review, int64, error) {
	var pending []model.Review
	reviews, total, err := s.reviewRepo.List(p)
	if err != nil {
		return nil, 0, err
	}
	for _, r := range reviews {
		if r.Comment == "" || r.Rating == 0 {
			pending = append(pending, r)
		}
	}
	return pending, total, nil
}

func (s *AdminService) AuditReview(id uint, status int, reason string) error {
	review, err := s.reviewRepo.GetByID(id)
	if err != nil {
		return ErrReviewNotFound
	}
	review.Comment = reason
	return s.reviewRepo.Update(review)
}

func (s *AdminService) ApproveReview(id uint) error {
	review, err := s.reviewRepo.GetByID(id)
	if err != nil {
		return ErrReviewNotFound
	}
	return s.reviewRepo.Update(review)
}

func (s *AdminService) MarkReviewViolation(id uint, reason string) error {
	review, err := s.reviewRepo.GetByID(id)
	if err != nil {
		return ErrReviewNotFound
	}
	review.Comment = "Violation: " + reason
	return s.reviewRepo.Update(review)
}

func (s *AdminService) DeleteReview(id uint) error {
	return s.reviewRepo.Delete(id)
}

func (s *AdminService) BatchUpdateReviewStatus(ids []uint, status int) error {
	for _, id := range ids {
		review, err := s.reviewRepo.GetByID(id)
		if err != nil {
			continue
		}
		review.Comment = string(rune(status))
		s.reviewRepo.Update(review)
	}
	return nil
}

func (s *AdminService) BatchDeleteReviews(ids []uint) error {
	for _, id := range ids {
		if err := s.reviewRepo.Delete(id); err != nil {
			return err
		}
	}
	return nil
}
