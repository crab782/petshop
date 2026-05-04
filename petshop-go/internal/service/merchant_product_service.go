package service

import (
	"errors"

	"petshop-go/internal/api/dto/request"
	"petshop-go/internal/api/dto/response"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"
	appError "petshop-go/pkg/errors"
)

type MerchantProductService struct {
	productRepo *repository.ProductRepository
}

func NewMerchantProductService(productRepo *repository.ProductRepository) *MerchantProductService {
	return &MerchantProductService{productRepo: productRepo}
}

func (s *MerchantProductService) GetProducts(merchantID uint, page, pageSize int) ([]response.ProductResponse, int64, error) {
	pagination := &repository.Pagination{Page: page, PageSize: pageSize}
	products, total, err := s.productRepo.ListByMerchantID(merchantID, pagination)
	if err != nil {
		return nil, 0, err
	}

	responses := make([]response.ProductResponse, len(products))
	for i, p := range products {
		responses[i] = *response.ToProductResponse(&p)
	}
	return responses, total, nil
}

func (s *MerchantProductService) CreateProduct(merchantID uint, req *request.ProductCreateRequest) error {
	product := &model.Product{
		MerchantID:  merchantID,
		Name:        req.Name,
		Description: req.Description,
		Price:       req.Price,
		Stock:       req.Stock,
		Image:       req.Image,
		CategoryID:  req.CategoryID,
		Status:      1,
	}
	return s.productRepo.Create(product)
}

func (s *MerchantProductService) GetProductByID(merchantID, productID uint) (*response.ProductResponse, error) {
	product, err := s.productRepo.GetByID(productID)
	if err != nil {
		return nil, appError.ErrNotFound
	}
	if product.MerchantID != merchantID {
		return nil, appError.ErrForbidden
	}
	return response.ToProductResponse(product), nil
}

func (s *MerchantProductService) UpdateProduct(merchantID, productID uint, req *request.ProductUpdateRequest) error {
	product, err := s.productRepo.GetByID(productID)
	if err != nil {
		return appError.ErrNotFound
	}
	if product.MerchantID != merchantID {
		return appError.ErrForbidden
	}

	product.Name = req.Name
	product.Description = req.Description
	product.Price = req.Price
	product.Stock = req.Stock
	product.Image = req.Image
	product.CategoryID = req.CategoryID

	return s.productRepo.Update(product)
}

func (s *MerchantProductService) DeleteProduct(merchantID, productID uint) error {
	product, err := s.productRepo.GetByID(productID)
	if err != nil {
		return appError.ErrNotFound
	}
	if product.MerchantID != merchantID {
		return appError.ErrForbidden
	}
	return s.productRepo.Delete(productID)
}

func (s *MerchantProductService) GetProductsPaged(merchantID uint, req *request.ProductPagedRequest) (*response.PaginatedResponse, error) {
	page := req.Page
	if page < 1 {
		page = 1
	}
	pageSize := req.PageSize
	if pageSize < 1 || pageSize > 100 {
		pageSize = 10
	}

	pagination := &repository.Pagination{Page: page, PageSize: pageSize}
	products, total, err := s.productRepo.ListByMerchantID(merchantID, pagination)
	if err != nil {
		return nil, err
	}

	items := make([]response.ProductResponse, len(products))
	for i, p := range products {
		items[i] = *response.ToProductResponse(&p)
	}

	return response.ToPaginatedResponse(items, total, page, pageSize), nil
}

func (s *MerchantProductService) UpdateProductStatus(merchantID, productID uint, status int) error {
	product, err := s.productRepo.GetByID(productID)
	if err != nil {
		return appError.ErrNotFound
	}
	if product.MerchantID != merchantID {
		return appError.ErrForbidden
	}

	product.Status = status
	return s.productRepo.Update(product)
}

func (s *MerchantProductService) BatchUpdateStatus(merchantID uint, IDs []uint, status int) error {
	for _, id := range IDs {
		product, err := s.productRepo.GetByID(id)
		if err != nil {
			continue
		}
		if product.MerchantID != merchantID {
			continue
		}
		product.Status = status
		s.productRepo.Update(product)
	}
	return nil
}

func (s *MerchantProductService) BatchDelete(merchantID uint, IDs []uint) error {
	for _, id := range IDs {
		product, err := s.productRepo.GetByID(id)
		if err != nil {
			continue
		}
		if product.MerchantID != merchantID {
			continue
		}
		s.productRepo.Delete(id)
	}
	return nil
}
