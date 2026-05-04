package service

import (
	"petshop-go/internal/api/dto/request"
	"petshop-go/internal/api/dto/response"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"
	"petshop-go/pkg/errors"
	"time"
)

type OrderService struct {
	orderRepo          *repository.OrderRepository
	orderItemRepo      *repository.ProductOrderItemRepository
	productRepo        *repository.ProductRepository
	merchantRepo       *repository.MerchantRepository
	addressRepo        *repository.AddressRepository
}

func NewOrderService(
	orderRepo *repository.OrderRepository,
	orderItemRepo *repository.ProductOrderItemRepository,
	productRepo *repository.ProductRepository,
	merchantRepo *repository.MerchantRepository,
	addressRepo *repository.AddressRepository,
) *OrderService {
	return &OrderService{
		orderRepo:     orderRepo,
		orderItemRepo: orderItemRepo,
		productRepo:   productRepo,
		merchantRepo:  merchantRepo,
		addressRepo:   addressRepo,
	}
}

func (s *OrderService) GetOrders(userID uint, req *request.OrderListRequest) ([]response.OrderResponse, int64, error) {
	if req.Page < 1 {
		req.Page = 1
	}
	if req.PageSize < 1 || req.PageSize > 100 {
		req.PageSize = 10
	}

	orders, total, err := s.orderRepo.ListByUserID(userID, &repository.Pagination{Page: req.Page, PageSize: req.PageSize})
	if err != nil {
		return nil, 0, err
	}

	var orderResponses []response.OrderResponse
	for _, order := range orders {
		items, _ := s.orderItemRepo.ListByOrderID(order.ID)
		var itemResponses []response.OrderItemResponse
		for _, item := range items {
			itemResponses = append(itemResponses, response.OrderItemResponse{
				ID:       item.ID,
				ProductID: item.ProductID,
				Quantity: item.Quantity,
				Price:    item.Price,
				Subtotal: float64(item.Quantity) * item.Price,
			})
		}

		merchant, _ := s.merchantRepo.GetByID(order.MerchantID)
		merchantName := ""
		if merchant != nil {
			merchantName = merchant.Name
		}

		orderResponses = append(orderResponses, response.OrderResponse{
			ID:               order.ID,
			UserID:           order.UserID,
			MerchantID:       order.MerchantID,
			TotalPrice:       order.TotalPrice,
			Status:           order.Status,
			ShippingAddress:  order.ShippingAddress,
			LogisticsCompany: order.LogisticsCompany,
			TrackingNumber:   order.TrackingNumber,
			CreatedAt:        order.CreatedAt,
			UpdatedAt:        order.UpdatedAt,
			MerchantName:     merchantName,
			Items:            itemResponses,
		})
	}

	return orderResponses, total, nil
}

func (s *OrderService) CreateOrder(userID uint, req *request.CreateOrderRequest) (*response.OrderResponse, error) {
	var totalPrice float64
	var orderItems []model.ProductOrderItem

	for _, item := range req.Items {
		product, err := s.productRepo.GetByID(item.ProductID)
		if err != nil {
			return nil, errors.ErrNotFound
		}

		subtotal := product.Price * float64(item.Quantity)
		totalPrice += subtotal

		orderItems = append(orderItems, model.ProductOrderItem{
			ProductID: item.ProductID,
			Quantity:  item.Quantity,
			Price:     product.Price,
		})
	}

	var shippingAddress string
	if req.AddressID > 0 {
		address, err := s.addressRepo.GetByID(req.AddressID)
		if err == nil && address.UserID == userID {
			shippingAddress = address.Province + address.City + address.District + address.DetailAddress
		}
	} else if req.ShippingAddress != "" {
		shippingAddress = req.ShippingAddress
	}

	order := &model.ProductOrder{
		UserID:           userID,
		MerchantID:       req.MerchantID,
		TotalPrice:       totalPrice,
		Status:           1,
		ShippingAddress:  shippingAddress,
	}

	if err := s.orderRepo.Create(order); err != nil {
		return nil, err
	}

	for i := range orderItems {
		orderItems[i].OrderID = order.ID
		if err := s.orderItemRepo.Create(&orderItems[i]); err != nil {
			return nil, err
		}
	}

	merchant, _ := s.merchantRepo.GetByID(order.MerchantID)
	merchantName := ""
	if merchant != nil {
		merchantName = merchant.Name
	}

	var itemResponses []response.OrderItemResponse
	for _, item := range orderItems {
		product, _ := s.productRepo.GetByID(item.ProductID)
		productName := ""
		productImage := ""
		if product != nil {
			productName = product.Name
			productImage = product.Image
		}
		itemResponses = append(itemResponses, response.OrderItemResponse{
			ID:           item.ID,
			ProductID:    item.ProductID,
			ProductName:  productName,
			ProductImage: productImage,
			Quantity:     item.Quantity,
			Price:        item.Price,
			Subtotal:     float64(item.Quantity) * item.Price,
		})
	}

	return &response.OrderResponse{
		ID:               order.ID,
		UserID:           order.UserID,
		MerchantID:       order.MerchantID,
		TotalPrice:       order.TotalPrice,
		Status:           order.Status,
		ShippingAddress:  order.ShippingAddress,
		CreatedAt:        order.CreatedAt,
		UpdatedAt:        order.UpdatedAt,
		MerchantName:     merchantName,
		Items:            itemResponses,
	}, nil
}

func (s *OrderService) GetOrder(userID, orderID uint) (*response.OrderDetailResponse, error) {
	order, err := s.orderRepo.GetByID(orderID)
	if err != nil {
		return nil, errors.ErrNotFound
	}

	if order.UserID != userID {
		return nil, errors.ErrForbidden
	}

	items, _ := s.orderItemRepo.ListByOrderID(orderID)
	var itemResponses []response.OrderItemDetailResponse
	for _, item := range items {
		product, _ := s.productRepo.GetByID(item.ProductID)
		productName := ""
		productImage := ""
		productPrice := float64(0)
		if product != nil {
			productName = product.Name
			productImage = product.Image
			productPrice = product.Price
		}
		itemResponses = append(itemResponses, response.OrderItemDetailResponse{
			ID:           item.ID,
			ProductID:    item.ProductID,
			ProductName:  productName,
			ProductImage: productImage,
			ProductPrice: productPrice,
			Quantity:     item.Quantity,
			Price:        item.Price,
			Subtotal:     float64(item.Quantity) * item.Price,
		})
	}

	return &response.OrderDetailResponse{
		ID:               order.ID,
		UserID:           order.UserID,
		MerchantID:       order.MerchantID,
		TotalPrice:       order.TotalPrice,
		Status:           order.Status,
		ShippingAddress:  order.ShippingAddress,
		LogisticsCompany: order.LogisticsCompany,
		TrackingNumber:   order.TrackingNumber,
		CreatedAt:        order.CreatedAt,
		UpdatedAt:        order.UpdatedAt,
		Items:            itemResponses,
	}, nil
}

func (s *OrderService) PreviewOrder(userID uint, req *request.PreviewOrderRequest) (*response.OrderPreviewResponse, error) {
	var totalPrice float64
	var items []response.OrderItemResponse

	for _, item := range req.Items {
		product, err := s.productRepo.GetByID(item.ProductID)
		if err != nil {
			return nil, errors.ErrNotFound
		}

		subtotal := product.Price * float64(item.Quantity)
		totalPrice += subtotal

		items = append(items, response.OrderItemResponse{
			ID:          product.ID,
			ProductID:   product.ID,
			ProductName: product.Name,
			ProductImage: product.Image,
			Quantity:   item.Quantity,
			Price:      product.Price,
			Subtotal:   subtotal,
		})
	}

	shippingFee := float64(0)
	if totalPrice < 99 {
		shippingFee = 10
	}

	finalPrice := totalPrice + shippingFee

	return &response.OrderPreviewResponse{
		Items:       items,
		TotalPrice:  totalPrice,
		ShippingFee: shippingFee,
		Discount:    0,
		FinalPrice:  finalPrice,
	}, nil
}

func (s *OrderService) PayOrder(userID, orderID uint, req *request.PayOrderRequest) error {
	order, err := s.orderRepo.GetByID(orderID)
	if err != nil {
		return errors.ErrNotFound
	}

	if order.UserID != userID {
		return errors.ErrForbidden
	}

	if order.Status != 1 {
		return errors.ErrBadRequest
	}

	order.Status = 2

	return s.orderRepo.Update(order)
}

func (s *OrderService) GetPaymentStatus(userID, orderID uint) (*response.PaymentStatusResponse, error) {
	order, err := s.orderRepo.GetByID(orderID)
	if err != nil {
		return nil, errors.ErrNotFound
	}

	if order.UserID != userID {
		return nil, errors.ErrForbidden
	}

	paid := order.Status >= 2

	return &response.PaymentStatusResponse{
		OrderID: order.ID,
		Paid:    paid,
	}, nil
}

func (s *OrderService) CancelOrder(userID, orderID uint, req *request.CancelOrderRequest) error {
	order, err := s.orderRepo.GetByID(orderID)
	if err != nil {
		return errors.ErrNotFound
	}

	if order.UserID != userID {
		return errors.ErrForbidden
	}

	if order.Status != 1 && order.Status != 2 {
		return errors.ErrBadRequest
	}

	order.Status = 6

	return s.orderRepo.Update(order)
}

func (s *OrderService) ApplyRefund(userID, orderID uint, req *request.RefundOrderRequest) error {
	order, err := s.orderRepo.GetByID(orderID)
	if err != nil {
		return errors.ErrNotFound
	}

	if order.UserID != userID {
		return errors.ErrForbidden
	}

	if order.Status != 2 && order.Status != 3 {
		return errors.ErrBadRequest
	}

	order.Status = 7

	return s.orderRepo.Update(order)
}

func (s *OrderService) ConfirmReceipt(userID, orderID uint) error {
	order, err := s.orderRepo.GetByID(orderID)
	if err != nil {
		return errors.ErrNotFound
	}

	if order.UserID != userID {
		return errors.ErrForbidden
	}

	if order.Status != 3 {
		return errors.ErrBadRequest
	}

	order.Status = 4

	return s.orderRepo.Update(order)
}

func (s *OrderService) DeleteOrder(userID, orderID uint) error {
	order, err := s.orderRepo.GetByID(orderID)
	if err != nil {
		return errors.ErrNotFound
	}

	if order.UserID != userID {
		return errors.ErrForbidden
	}

	if order.Status != 4 && order.Status != 6 && order.Status != 7 {
		return errors.ErrBadRequest
	}

	return s.orderRepo.Delete(orderID)
}

func (s *OrderService) BatchCancelOrders(userID uint, req *request.BatchCancelOrderRequest) error {
	for _, orderID := range req.OrderIDs {
		order, err := s.orderRepo.GetByID(orderID)
		if err != nil {
			continue
		}

		if order.UserID == userID && (order.Status == 1 || order.Status == 2) {
			order.Status = 6
			s.orderRepo.Update(order)
		}
	}

	return nil
}

func (s *OrderService) BatchDeleteOrders(userID uint, req *request.BatchDeleteOrderRequest) error {
	for _, orderID := range req.OrderIDs {
		order, err := s.orderRepo.GetByID(orderID)
		if err != nil {
			continue
		}

		if order.UserID == userID && (order.Status == 4 || order.Status == 6 || order.Status == 7) {
			s.orderRepo.Delete(orderID)
		}
	}

	return nil
}

func (s *OrderService) GetOrderStats(userID uint) (*response.OrderStatsResponse, error) {
	orders, _, err := s.orderRepo.ListByUserID(userID, &repository.Pagination{Page: 1, PageSize: 1000})
	if err != nil {
		return nil, err
	}

	var totalOrders, pendingOrders, paidOrders, shippedOrders, completedOrders, cancelledOrders, refundedOrders int
	var totalSpent float64

	for _, order := range orders {
		totalOrders++

		switch order.Status {
		case 1:
			pendingOrders++
		case 2:
			paidOrders++
		case 3:
			shippedOrders++
		case 4:
			completedOrders++
			totalSpent += order.TotalPrice
		case 6:
			cancelledOrders++
		case 7:
			refundedOrders++
		}
	}

	return &response.OrderStatsResponse{
		TotalOrders:     totalOrders,
		PendingOrders:   pendingOrders,
		PaidOrders:      paidOrders,
		ShippedOrders:   shippedOrders,
		CompletedOrders: completedOrders,
		CancelledOrders: cancelledOrders,
		RefundedOrders:  refundedOrders,
		TotalSpent:      totalSpent,
	}, nil
}

func (s *OrderService) UpdateOrderStatus(orderID uint, status int) error {
	order, err := s.orderRepo.GetByID(orderID)
	if err != nil {
		return err
	}

	order.Status = status
	return s.orderRepo.Update(order)
}

func (s *OrderService) UpdateOrderShipping(orderID uint, company, trackingNumber string) error {
	order, err := s.orderRepo.GetByID(orderID)
	if err != nil {
		return err
	}

	order.LogisticsCompany = company
	order.TrackingNumber = trackingNumber
	order.Status = 3

	return s.orderRepo.Update(order)
}
