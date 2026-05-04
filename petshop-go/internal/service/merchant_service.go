package service

import (
	"errors"

	"petshop-go/internal/api/dto/request"
	"petshop-go/internal/api/dto/response"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"
	"petshop-go/pkg/errors"
)

type MerchantService struct {
	merchantRepo *repository.MerchantRepository
}

func NewMerchantService(merchantRepo *repository.MerchantRepository) *MerchantService {
	return &MerchantService{merchantRepo: merchantRepo}
}

func (s *MerchantService) GetProfile(merchantID uint) (*response.MerchantProfileResponse, error) {
	merchant, err := s.merchantRepo.GetByID(merchantID)
	if err != nil {
		return nil, errors.ErrNotFound
	}
	return response.ToMerchantProfileResponse(merchant), nil
}

func (s *MerchantService) GetInfo(merchantID uint) (*response.MerchantInfoResponse, error) {
	merchant, err := s.merchantRepo.GetByID(merchantID)
	if err != nil {
		return nil, errors.ErrNotFound
	}
	return response.ToMerchantInfoResponse(merchant), nil
}

func (s *MerchantService) UpdateProfile(merchantID uint, req *request.MerchantUpdateRequest) error {
	merchant, err := s.merchantRepo.GetByID(merchantID)
	if err != nil {
		return errors.ErrNotFound
	}

	merchant.Name = req.Name
	merchant.ContactPerson = req.ContactPerson
	merchant.Phone = req.Phone
	merchant.Email = req.Email
	merchant.Address = req.Address
	merchant.Logo = req.Logo
	merchant.Description = req.Description

	return s.merchantRepo.Update(merchant)
}

func (s *MerchantService) GetSettings(merchantID uint) (*response.MerchantSettingsResponse, error) {
	merchant, err := s.merchantRepo.GetByID(merchantID)
	if err != nil {
		return nil, errors.ErrNotFound
	}

	return &response.MerchantSettingsResponse{
		MerchantID:     merchant.ID,
		BusinessStatus: merchant.Status,
		AutoConfirm:    false,
		NotifyEmail:    true,
		NotifySMS:      true,
		WorkingHours:   "09:00-18:00",
		HolidayMode:    false,
		UpdatedAt:      merchant.UpdatedAt,
	}, nil
}

func (s *MerchantService) UpdateSettings(merchantID uint, businessStatus int) error {
	merchant, err := s.merchantRepo.GetByID(merchantID)
	if err != nil {
		return errors.ErrNotFound
	}

	merchant.Status = businessStatus
	return s.merchantRepo.Update(merchant)
}

func (s *MerchantService) ToggleBusinessStatus(merchantID uint) error {
	merchant, err := s.merchantRepo.GetByID(merchantID)
	if err != nil {
		return errors.ErrNotFound
	}

	if merchant.Status == 1 {
		merchant.Status = 0
	} else {
		merchant.Status = 1
	}

	return s.merchantRepo.Update(merchant)
}

func (s *MerchantService) ChangePassword(merchantID uint, oldPassword, newPassword string) error {
	merchant, err := s.merchantRepo.GetByID(merchantID)
	if err != nil {
		return errors.ErrNotFound
	}

	if merchant.Password != oldPassword {
		return errors.ErrUnauthorized
	}

	merchant.Password = newPassword
	return s.merchantRepo.Update(merchant)
}

func (s *MerchantService) BindPhone(merchantID uint, phone, verifyCode string) error {
	merchant, err := s.merchantRepo.GetByID(merchantID)
	if err != nil {
		return errors.ErrNotFound
	}

	merchant.Phone = phone
	return s.merchantRepo.Update(merchant)
}

func (s *MerchantService) BindEmail(merchantID uint, email, verifyCode string) error {
	merchant, err := s.merchantRepo.GetByID(merchantID)
	if err != nil {
		return errors.ErrNotFound
	}

	merchant.Email = email
	return s.merchantRepo.Update(merchant)
}

func (s *MerchantService) SendVerifyCode(target, verifyType string) error {
	return nil
}

type ServiceManagementService struct {
	serviceRepo *repository.ServiceRepository
}

func NewServiceManagementService(serviceRepo *repository.ServiceRepository) *ServiceManagementService {
	return &ServiceManagementService{serviceRepo: serviceRepo}
}

func (s *ServiceManagementService) GetServices(merchantID uint, page, pageSize int) ([]response.ServiceResponse, int64, error) {
	pagination := &repository.Pagination{Page: page, PageSize: pageSize}
	services, total, err := s.serviceRepo.ListByMerchantID(merchantID, pagination)
	if err != nil {
		return nil, 0, err
	}

	responses := make([]response.ServiceResponse, len(services))
	for i, svc := range services {
		responses[i] = *response.ToServiceResponse(&svc)
	}
	return responses, total, nil
}

func (s *ServiceManagementService) CreateService(merchantID uint, req *request.ServiceCreateRequest) error {
	svc := &model.Service{
		MerchantID:  merchantID,
		Name:        req.Name,
		Description: req.Description,
		Price:       req.Price,
		Duration:    req.Duration,
		Image:       req.Image,
		CategoryID:  req.CategoryID,
		Status:      1,
	}
	return s.serviceRepo.Create(svc)
}

func (s *ServiceManagementService) GetServiceByID(merchantID, serviceID uint) (*response.ServiceResponse, error) {
	svc, err := s.serviceRepo.GetByID(serviceID)
	if err != nil {
		return nil, errors.ErrNotFound
	}
	if svc.MerchantID != merchantID {
		return nil, errors.ErrForbidden
	}
	return response.ToServiceResponse(svc), nil
}

func (s *ServiceManagementService) UpdateService(merchantID, serviceID uint, req *request.ServiceUpdateRequest) error {
	svc, err := s.serviceRepo.GetByID(serviceID)
	if err != nil {
		return errors.ErrNotFound
	}
	if svc.MerchantID != merchantID {
		return errors.ErrForbidden
	}

	svc.Name = req.Name
	svc.Description = req.Description
	svc.Price = req.Price
	svc.Duration = req.Duration
	svc.Image = req.Image
	svc.CategoryID = req.CategoryID

	return s.serviceRepo.Update(svc)
}

func (s *ServiceManagementService) DeleteService(merchantID, serviceID uint) error {
	svc, err := s.serviceRepo.GetByID(serviceID)
	if err != nil {
		return errors.ErrNotFound
	}
	if svc.MerchantID != merchantID {
		return errors.ErrForbidden
	}
	return s.serviceRepo.Delete(serviceID)
}

func (s *ServiceManagementService) BatchUpdateStatus(merchantID uint, IDs []uint, status int) error {
	for _, id := range IDs {
		svc, err := s.serviceRepo.GetByID(id)
		if err != nil {
			continue
		}
		if svc.MerchantID != merchantID {
			continue
		}
		svc.Status = status
		s.serviceRepo.Update(svc)
	}
	return nil
}

func (s *ServiceManagementService) BatchDelete(merchantID uint, IDs []uint) error {
	for _, id := range IDs {
		svc, err := s.serviceRepo.GetByID(id)
		if err != nil {
			continue
		}
		if svc.MerchantID != merchantID {
			continue
		}
		s.serviceRepo.Delete(id)
	}
	return nil
}

type CategoryService struct {
	categoryRepo *repository.CategoryRepository
}

func NewCategoryService(categoryRepo *repository.CategoryRepository) *CategoryService {
	return &CategoryService{categoryRepo: categoryRepo}
}

func (s *CategoryService) GetCategories(merchantID uint) ([]response.CategoryResponse, error) {
	categories, err := s.categoryRepo.ListByMerchantID(merchantID)
	if err != nil {
		return nil, err
	}

	responses := make([]response.CategoryResponse, len(categories))
	for i, cat := range categories {
		responses[i] = *response.ToCategoryResponse(&cat)
	}
	return responses, nil
}

func (s *CategoryService) CreateCategory(merchantID uint, req *request.CategoryCreateRequest) error {
	cat := &model.Category{
		MerchantID: merchantID,
		Name:       req.Name,
		ParentID:   req.ParentID,
		SortOrder:  req.SortOrder,
		Status:     1,
	}
	return s.categoryRepo.Create(cat)
}

func (s *CategoryService) UpdateCategory(merchantID, categoryID uint, req *request.CategoryUpdateRequest) error {
	cat, err := s.categoryRepo.GetByID(categoryID)
	if err != nil {
		return errors.ErrNotFound
	}
	if cat.MerchantID != merchantID {
		return errors.ErrForbidden
	}

	cat.Name = req.Name
	cat.ParentID = req.ParentID
	cat.SortOrder = req.SortOrder

	return s.categoryRepo.Update(cat)
}

func (s *CategoryService) DeleteCategory(merchantID, categoryID uint) error {
	cat, err := s.categoryRepo.GetByID(categoryID)
	if err != nil {
		return errors.ErrNotFound
	}
	if cat.MerchantID != merchantID {
		return errors.ErrForbidden
	}
	return s.categoryRepo.Delete(categoryID)
}

func (s *CategoryService) UpdateCategoryStatus(merchantID, categoryID uint, status int) error {
	cat, err := s.categoryRepo.GetByID(categoryID)
	if err != nil {
		return errors.ErrNotFound
	}
	if cat.MerchantID != merchantID {
		return errors.ErrForbidden
	}

	cat.Status = status
	return s.categoryRepo.Update(cat)
}

func (s *CategoryService) BatchUpdateCategoryStatus(merchantID uint, IDs []uint, status int) error {
	for _, id := range IDs {
		cat, err := s.categoryRepo.GetByID(id)
		if err != nil {
			continue
		}
		if cat.MerchantID != merchantID {
			continue
		}
		cat.Status = status
		s.categoryRepo.Update(cat)
	}
	return nil
}

func (s *CategoryService) BatchDeleteCategories(merchantID uint, IDs []uint) error {
	for _, id := range IDs {
		cat, err := s.categoryRepo.GetByID(id)
		if err != nil {
			continue
		}
		if cat.MerchantID != merchantID {
			continue
		}
		s.categoryRepo.Delete(id)
	}
	return nil
}
