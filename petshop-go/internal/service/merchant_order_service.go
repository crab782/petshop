package service

import (
	"time"

	"petshop-go/internal/api/dto/response"
	"petshop-go/internal/repository"
	appError "petshop-go/pkg/errors"
)

type MerchantOrderService struct {
	orderRepo *repository.OrderRepository
}

func NewMerchantOrderService(orderRepo *repository.OrderRepository) *MerchantOrderService {
	return &MerchantOrderService{orderRepo: orderRepo}
}

func (s *MerchantOrderService) GetOrders(merchantID uint, page, pageSize, status int) ([]response.ProductOrderResponse, int64, error) {
	pagination := &repository.Pagination{Page: page, PageSize: pageSize}
	orders, total, err := s.orderRepo.ListByMerchantID(merchantID, pagination)
	if err != nil {
		return nil, 0, err
	}

	var filtered []response.ProductOrderResponse
	for _, o := range orders {
		if status == 0 || o.Status == status {
			filtered = append(filtered, *response.ToProductOrderResponse(&o))
		}
	}

	return filtered, total, nil
}

func (s *MerchantOrderService) UpdateOrderStatus(merchantID, orderID uint, status int) error {
	order, err := s.orderRepo.GetByID(orderID)
	if err != nil {
		return appError.ErrNotFound
	}
	if order.MerchantID != merchantID {
		return appError.ErrForbidden
	}

	order.Status = status
	return s.orderRepo.Update(order)
}

func (s *MerchantOrderService) GetProductOrders(merchantID uint, page, pageSize, status int) ([]response.ProductOrderResponse, int64, error) {
	pagination := &repository.Pagination{Page: page, PageSize: pageSize}
	orders, total, err := s.orderRepo.ListByMerchantID(merchantID, pagination)
	if err != nil {
		return nil, 0, err
	}

	var filtered []response.ProductOrderResponse
	for _, o := range orders {
		if status == 0 || o.Status == status {
			filtered = append(filtered, *response.ToProductOrderResponse(&o))
		}
	}

	return filtered, total, nil
}

func (s *MerchantOrderService) UpdateProductOrderStatus(merchantID, orderID uint, status int) error {
	order, err := s.orderRepo.GetByID(orderID)
	if err != nil {
		return appError.ErrNotFound
	}
	if order.MerchantID != merchantID {
		return appError.ErrForbidden
	}

	order.Status = status
	return s.orderRepo.Update(order)
}

func (s *MerchantOrderService) UpdateLogistics(merchantID, orderID uint, logisticsCompany, trackingNumber string) error {
	order, err := s.orderRepo.GetByID(orderID)
	if err != nil {
		return appError.ErrNotFound
	}
	if order.MerchantID != merchantID {
		return appError.ErrForbidden
	}

	order.LogisticsCompany = logisticsCompany
	order.TrackingNumber = trackingNumber
	return s.orderRepo.Update(order)
}
