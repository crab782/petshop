package handlers

import (
	"strconv"

	"petshop-go/internal/api/dto/request"
	"petshop-go/internal/api/dto/response"
	"petshop-go/internal/api/middleware"
	"petshop-go/internal/service"
	"petshop-go/pkg/errors"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type UserHandler struct {
	userService         *service.UserService
	appointmentService *service.AppointmentService
	orderService       *service.OrderService
}

func NewUserHandler(
	userService *service.UserService,
	appointmentService *service.AppointmentService,
	orderService *service.OrderService,
) *UserHandler {
	return &UserHandler{
		userService:         userService,
		appointmentService: appointmentService,
		orderService:       orderService,
	}
}

func (h *UserHandler) GetProfile(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	result, err := h.userService.GetProfile(userID)
	if err != nil {
		response.InternalError(c, "failed to get profile")
		return
	}

	response.Success(c, result)
}

func (h *UserHandler) UpdateProfile(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.UserProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.userService.UpdateProfile(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to update profile")
		return
	}

	response.Success(c, result)
}

func (h *UserHandler) GetHomeStats(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.HomeStatsRequest
	if err := c.ShouldBindQuery(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.userService.GetHomeStats(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to get home stats")
		return
	}

	response.Success(c, result)
}

func (h *UserHandler) GetHomeActivities(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.HomeActivitiesRequest
	if err := c.ShouldBindQuery(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.userService.GetHomeActivities(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to get home activities")
		return
	}

	response.Success(c, result)
}

func (h *UserHandler) GetPets(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.PetListRequest
	if err := c.ShouldBindQuery(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, total, err := h.userService.GetPets(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to get pets")
		return
	}

	response.Success(c, response.SuccessPage(result, total, req.Page, req.PageSize))
}

func (h *UserHandler) CreatePet(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.CreatePetRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.userService.CreatePet(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to create pet")
		return
	}

	response.Created(c, result)
}

func (h *UserHandler) GetPet(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	petID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid pet id")
		return
	}

	result, err := h.userService.GetPet(userID, uint(petID))
	if err != nil {
		if err == errors.ErrNotFound {
			response.NotFound(c, "pet not found")
			return
		}
		if err == errors.ErrForbidden {
			response.Forbidden(c, "access denied")
			return
		}
		response.InternalError(c, "failed to get pet")
		return
	}

	response.Success(c, result)
}

func (h *UserHandler) UpdatePet(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	petID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid pet id")
		return
	}

	var req request.UpdatePetRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.userService.UpdatePet(userID, uint(petID), &req)
	if err != nil {
		if err == errors.ErrNotFound {
			response.NotFound(c, "pet not found")
			return
		}
		if err == errors.ErrForbidden {
			response.Forbidden(c, "access denied")
			return
		}
		response.InternalError(c, "failed to update pet")
		return
	}

	response.Success(c, result)
}

func (h *UserHandler) DeletePet(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	petID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid pet id")
		return
	}

	err = h.userService.DeletePet(userID, uint(petID))
	if err != nil {
		if err == errors.ErrNotFound {
			response.NotFound(c, "pet not found")
			return
		}
		if err == errors.ErrForbidden {
			response.Forbidden(c, "access denied")
			return
		}
		response.InternalError(c, "failed to delete pet")
		return
	}

	response.Success(c, gin.H{"message": "pet deleted successfully"})
}

func (h *UserHandler) GetAppointments(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.AppointmentListRequest
	if err := c.ShouldBindQuery(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, total, err := h.appointmentService.GetAppointments(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to get appointments")
		return
	}

	response.Success(c, response.SuccessPage(result, total, req.Page, req.PageSize))
}

func (h *UserHandler) CreateAppointment(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.CreateAppointmentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.appointmentService.CreateAppointment(userID, &req)
	if err != nil {
		if err == errors.ErrBadRequest {
			response.BadRequest(c, err, "invalid appointment data")
			return
		}
		response.InternalError(c, "failed to create appointment")
		return
	}

	response.Created(c, result)
}

func (h *UserHandler) GetAppointment(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	appointmentID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid appointment id")
		return
	}

	result, err := h.appointmentService.GetAppointment(userID, uint(appointmentID))
	if err != nil {
		if err == errors.ErrNotFound {
			response.NotFound(c, "appointment not found")
			return
		}
		if err == errors.ErrForbidden {
			response.Forbidden(c, "access denied")
			return
		}
		response.InternalError(c, "failed to get appointment")
		return
	}

	response.Success(c, result)
}

func (h *UserHandler) CancelAppointment(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	appointmentID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid appointment id")
		return
	}

	var req request.CancelAppointmentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err = h.appointmentService.CancelAppointment(userID, uint(appointmentID), &req)
	if err != nil {
		if err == errors.ErrNotFound {
			response.NotFound(c, "appointment not found")
			return
		}
		if err == errors.ErrForbidden {
			response.Forbidden(c, "access denied")
			return
		}
		if err == errors.ErrBadRequest {
			response.BadRequest(c, err, "appointment cannot be cancelled")
			return
		}
		response.InternalError(c, "failed to cancel appointment")
		return
	}

	response.Success(c, gin.H{"message": "appointment cancelled successfully"})
}

func (h *UserHandler) GetAppointmentStats(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.AppointmentStatsRequest
	if err := c.ShouldBindQuery(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.appointmentService.GetAppointmentStats(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to get appointment stats")
		return
	}

	response.Success(c, result)
}

func (h *UserHandler) GetOrders(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.OrderListRequest
	if err := c.ShouldBindQuery(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, total, err := h.orderService.GetOrders(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to get orders")
		return
	}

	response.Success(c, response.SuccessPage(result, total, req.Page, req.PageSize))
}

func (h *UserHandler) CreateOrder(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.CreateOrderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.orderService.CreateOrder(userID, &req)
	if err != nil {
		if err == errors.ErrNotFound {
			response.NotFound(c, "product not found")
			return
		}
		response.InternalError(c, "failed to create order")
		return
	}

	response.Created(c, result)
}

func (h *UserHandler) GetOrder(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	orderID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid order id")
		return
	}

	result, err := h.orderService.GetOrder(userID, uint(orderID))
	if err != nil {
		if err == errors.ErrNotFound {
			response.NotFound(c, "order not found")
			return
		}
		if err == errors.ErrForbidden {
			response.Forbidden(c, "access denied")
			return
		}
		response.InternalError(c, "failed to get order")
		return
	}

	response.Success(c, result)
}

func (h *UserHandler) PreviewOrder(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.PreviewOrderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.orderService.PreviewOrder(userID, &req)
	if err != nil {
		if err == errors.ErrNotFound {
			response.NotFound(c, "product not found")
			return
		}
		response.InternalError(c, "failed to preview order")
		return
	}

	response.Success(c, result)
}

func (h *UserHandler) PayOrder(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	orderID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid order id")
		return
	}

	var req request.PayOrderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err = h.orderService.PayOrder(userID, uint(orderID), &req)
	if err != nil {
		if err == errors.ErrNotFound {
			response.NotFound(c, "order not found")
			return
		}
		if err == errors.ErrForbidden {
			response.Forbidden(c, "access denied")
			return
		}
		if err == errors.ErrBadRequest {
			response.BadRequest(c, err, "order cannot be paid")
			return
		}
		response.InternalError(c, "failed to pay order")
		return
	}

	response.Success(c, gin.H{"message": "payment successful"})
}

func (h *UserHandler) GetPaymentStatus(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	orderID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid order id")
		return
	}

	result, err := h.orderService.GetPaymentStatus(userID, uint(orderID))
	if err != nil {
		if err == errors.ErrNotFound {
			response.NotFound(c, "order not found")
			return
		}
		if err == errors.ErrForbidden {
			response.Forbidden(c, "access denied")
			return
		}
		response.InternalError(c, "failed to get payment status")
		return
	}

	response.Success(c, result)
}

func (h *UserHandler) CancelOrder(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	orderID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid order id")
		return
	}

	var req request.CancelOrderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err = h.orderService.CancelOrder(userID, uint(orderID), &req)
	if err != nil {
		if err == errors.ErrNotFound {
			response.NotFound(c, "order not found")
			return
		}
		if err == errors.ErrForbidden {
			response.Forbidden(c, "access denied")
			return
		}
		if err == errors.ErrBadRequest {
			response.BadRequest(c, err, "order cannot be cancelled")
			return
		}
		response.InternalError(c, "failed to cancel order")
		return
	}

	response.Success(c, gin.H{"message": "order cancelled successfully"})
}

func (h *UserHandler) ApplyRefund(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	orderID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid order id")
		return
	}

	var req request.RefundOrderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err = h.orderService.ApplyRefund(userID, uint(orderID), &req)
	if err != nil {
		if err == errors.ErrNotFound {
			response.NotFound(c, "order not found")
			return
		}
		if err == errors.ErrForbidden {
			response.Forbidden(c, "access denied")
			return
		}
		if err == errors.ErrBadRequest {
			response.BadRequest(c, err, "refund not allowed")
			return
		}
		response.InternalError(c, "failed to apply refund")
		return
	}

	response.Success(c, gin.H{"message": "refund applied successfully"})
}

func (h *UserHandler) ConfirmReceipt(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	orderID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid order id")
		return
	}

	err = h.orderService.ConfirmReceipt(userID, uint(orderID))
	if err != nil {
		if err == errors.ErrNotFound {
			response.NotFound(c, "order not found")
			return
		}
		if err == errors.ErrForbidden {
			response.Forbidden(c, "access denied")
			return
		}
		if err == errors.ErrBadRequest {
			response.BadRequest(c, err, "order cannot be confirmed")
			return
		}
		response.InternalError(c, "failed to confirm receipt")
		return
	}

	response.Success(c, gin.H{"message": "receipt confirmed successfully"})
}

func (h *UserHandler) DeleteOrder(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	orderID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid order id")
		return
	}

	err = h.orderService.DeleteOrder(userID, uint(orderID))
	if err != nil {
		if err == errors.ErrNotFound {
			response.NotFound(c, "order not found")
			return
		}
		if err == errors.ErrForbidden {
			response.Forbidden(c, "access denied")
			return
		}
		if err == errors.ErrBadRequest {
			response.BadRequest(c, err, "order cannot be deleted")
			return
		}
		response.InternalError(c, "failed to delete order")
		return
	}

	response.Success(c, gin.H{"message": "order deleted successfully"})
}

func (h *UserHandler) BatchCancelOrders(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.BatchCancelOrderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err := h.orderService.BatchCancelOrders(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to batch cancel orders")
		return
	}

	response.Success(c, gin.H{"message": "orders cancelled successfully"})
}

func (h *UserHandler) BatchDeleteOrders(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.BatchDeleteOrderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err := h.orderService.BatchDeleteOrders(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to batch delete orders")
		return
	}

	response.Success(c, gin.H{"message": "orders deleted successfully"})
}

func (h *UserHandler) GetAddresses(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	result, err := h.userService.GetAddresses(userID)
	if err != nil {
		response.InternalError(c, "failed to get addresses")
		return
	}

	response.Success(c, result)
}

func (h *UserHandler) CreateAddress(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.CreateAddressRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.userService.CreateAddress(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to create address")
		return
	}

	response.Created(c, result)
}

func (h *UserHandler) UpdateAddress(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	addressID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid address id")
		return
	}

	var req request.UpdateAddressRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.userService.UpdateAddress(userID, uint(addressID), &req)
	if err != nil {
		response.InternalError(c, "failed to update address")
		return
	}

	response.Success(c, result)
}

func (h *UserHandler) DeleteAddress(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	addressID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid address id")
		return
	}

	err = h.userService.DeleteAddress(userID, uint(addressID))
	if err != nil {
		response.InternalError(c, "failed to delete address")
		return
	}

	response.Success(c, gin.H{"message": "address deleted successfully"})
}

func (h *UserHandler) SetDefaultAddress(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	addressID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid address id")
		return
	}

	var req request.SetDefaultAddressRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err = h.userService.SetDefaultAddress(userID, uint(addressID), &req)
	if err != nil {
		response.InternalError(c, "failed to set default address")
		return
	}

	response.Success(c, gin.H{"message": "default address set successfully"})
}

func (h *UserHandler) GetReviews(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.ReviewListRequest
	if err := c.ShouldBindQuery(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, total, err := h.userService.GetReviews(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to get reviews")
		return
	}

	response.Success(c, response.SuccessPage(result, total, req.Page, req.PageSize))
}

func (h *UserHandler) CreateReview(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.CreateReviewRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.userService.CreateReview(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to create review")
		return
	}

	response.Created(c, result)
}

func (h *UserHandler) UpdateReview(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	reviewID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid review id")
		return
	}

	var req request.UpdateReviewRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.userService.UpdateReview(userID, uint(reviewID), &req)
	if err != nil {
		response.InternalError(c, "failed to update review")
		return
	}

	response.Success(c, result)
}

func (h *UserHandler) DeleteReview(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	reviewID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid review id")
		return
	}

	err = h.userService.DeleteReview(userID, uint(reviewID))
	if err != nil {
		response.InternalError(c, "failed to delete review")
		return
	}

	response.Success(c, gin.H{"message": "review deleted successfully"})
}

func (h *UserHandler) GetFavoriteMerchants(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.FavoriteListRequest
	if err := c.ShouldBindQuery(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, total, err := h.userService.GetFavoriteMerchants(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to get favorite merchants")
		return
	}

	response.Success(c, response.SuccessPage(result, total, req.Page, req.PageSize))
}

func (h *UserHandler) AddFavoriteMerchant(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.AddFavoriteMerchantRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err := h.userService.AddFavoriteMerchant(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to add favorite merchant")
		return
	}

	response.Success(c, gin.H{"message": "merchant added to favorites"})
}

func (h *UserHandler) RemoveFavoriteMerchant(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	favoriteID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid favorite id")
		return
	}

	err = h.userService.RemoveFavoriteMerchant(userID, uint(favoriteID))
	if err != nil {
		response.InternalError(c, "failed to remove favorite merchant")
		return
	}

	response.Success(c, gin.H{"message": "merchant removed from favorites"})
}

func (h *UserHandler) GetFavoriteServices(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.FavoriteListRequest
	if err := c.ShouldBindQuery(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, total, err := h.userService.GetFavoriteServices(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to get favorite services")
		return
	}

	response.Success(c, response.SuccessPage(result, total, req.Page, req.PageSize))
}

func (h *UserHandler) AddFavoriteService(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.AddFavoriteServiceRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err := h.userService.AddFavoriteService(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to add favorite service")
		return
	}

	response.Success(c, gin.H{"message": "service added to favorites"})
}

func (h *UserHandler) RemoveFavoriteService(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	favoriteID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid favorite id")
		return
	}

	err = h.userService.RemoveFavoriteService(userID, uint(favoriteID))
	if err != nil {
		response.InternalError(c, "failed to remove favorite service")
		return
	}

	response.Success(c, gin.H{"message": "service removed from favorites"})
}

func (h *UserHandler) AddFavoriteProduct(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.AddFavoriteProductRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err := h.userService.AddFavoriteProduct(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to add favorite product")
		return
	}

	response.Success(c, gin.H{"message": "product added to favorites"})
}

func (h *UserHandler) RemoveFavoriteProduct(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	favoriteID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid favorite id")
		return
	}

	err = h.userService.RemoveFavoriteProduct(userID, uint(favoriteID))
	if err != nil {
		response.InternalError(c, "failed to remove favorite product")
		return
	}

	response.Success(c, gin.H{"message": "product removed from favorites"})
}

func (h *UserHandler) CheckFavoriteProduct(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	productID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid product id")
		return
	}

	result, err := h.userService.CheckFavoriteProduct(userID, uint(productID))
	if err != nil {
		response.InternalError(c, "failed to check favorite status")
		return
	}

	response.Success(c, gin.H{"is_favorite": result})
}

func (h *UserHandler) GetNotifications(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.NotificationListRequest
	if err := c.ShouldBindQuery(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, total, err := h.userService.GetNotifications(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to get notifications")
		return
	}

	response.Success(c, response.SuccessPage(result, total, req.Page, req.PageSize))
}

func (h *UserHandler) MarkNotificationRead(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	notificationID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid notification id")
		return
	}

	err = h.userService.MarkNotificationRead(userID, uint(notificationID))
	if err != nil {
		response.InternalError(c, "failed to mark notification as read")
		return
	}

	response.Success(c, gin.H{"message": "notification marked as read"})
}

func (h *UserHandler) MarkAllNotificationsRead(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	err := h.userService.MarkAllNotificationsRead(userID)
	if err != nil {
		response.InternalError(c, "failed to mark all notifications as read")
		return
	}

	response.Success(c, gin.H{"message": "all notifications marked as read"})
}

func (h *UserHandler) BatchMarkNotificationsRead(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.BatchMarkNotificationReadRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err := h.userService.BatchMarkNotificationsRead(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to batch mark notifications as read")
		return
	}

	response.Success(c, gin.H{"message": "notifications marked as read"})
}

func (h *UserHandler) DeleteNotification(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	notificationID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid notification id")
		return
	}

	err = h.userService.DeleteNotification(userID, uint(notificationID))
	if err != nil {
		response.InternalError(c, "failed to delete notification")
		return
	}

	response.Success(c, gin.H{"message": "notification deleted successfully"})
}

func (h *UserHandler) BatchDeleteNotifications(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.BatchDeleteNotificationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err := h.userService.BatchDeleteNotifications(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to batch delete notifications")
		return
	}

	response.Success(c, gin.H{"message": "notifications deleted successfully"})
}

func (h *UserHandler) GetUnreadNotificationCount(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	result, err := h.userService.GetUnreadNotificationCount(userID)
	if err != nil {
		response.InternalError(c, "failed to get unread count")
		return
	}

	response.Success(c, result)
}

func (h *UserHandler) GetCart(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	result, err := h.userService.GetCart(userID)
	if err != nil {
		response.InternalError(c, "failed to get cart")
		return
	}

	response.Success(c, result)
}

func (h *UserHandler) AddToCart(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.AddToCartRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err := h.userService.AddToCart(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to add to cart")
		return
	}

	response.Success(c, gin.H{"message": "added to cart successfully"})
}

func (h *UserHandler) UpdateCart(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.UpdateCartRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err := h.userService.UpdateCart(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to update cart")
		return
	}

	response.Success(c, gin.H{"message": "cart updated successfully"})
}

func (h *UserHandler) RemoveCartItem(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	cartID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid cart item id")
		return
	}

	err = h.userService.RemoveCartItem(userID, uint(cartID))
	if err != nil {
		response.InternalError(c, "failed to remove cart item")
		return
	}

	response.Success(c, gin.H{"message": "cart item removed successfully"})
}

func (h *UserHandler) BatchRemoveCartItems(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.BatchRemoveCartRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err := h.userService.BatchRemoveCartItems(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to batch remove cart items")
		return
	}

	response.Success(c, gin.H{"message": "cart items removed successfully"})
}

func (h *UserHandler) GetPurchasedServices(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.PurchasedServicesRequest
	if err := c.ShouldBindQuery(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, total, err := h.userService.GetPurchasedServices(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to get purchased services")
		return
	}

	response.Success(c, response.SuccessPage(result, total, req.Page, req.PageSize))
}

func (h *UserHandler) GetServiceDetail(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	serviceID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid service id")
		return
	}

	result, err := h.userService.GetServiceDetail(userID, uint(serviceID))
	if err != nil {
		response.InternalError(c, "failed to get service detail")
		return
	}

	response.Success(c, result)
}

func (h *UserHandler) GetSearchHistory(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.SearchHistoryListRequest
	if err := c.ShouldBindQuery(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, total, err := h.userService.GetSearchHistory(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to get search history")
		return
	}

	response.Success(c, response.SuccessPage(result, total, req.Page, req.PageSize))
}

func (h *UserHandler) SaveSearchHistory(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.SaveSearchHistoryRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err := h.userService.SaveSearchHistory(userID, &req)
	if err != nil {
		response.InternalError(c, "failed to save search history")
		return
	}

	response.Success(c, gin.H{"message": "search history saved"})
}

func (h *UserHandler) ClearSearchHistory(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	err := h.userService.ClearSearchHistory(userID)
	if err != nil {
		response.InternalError(c, "failed to clear search history")
		return
	}

	response.Success(c, gin.H{"message": "search history cleared"})
}

func (h *UserHandler) RegisterRoutes(router *gin.RouterGroup, jwtManager interface{}) {
	user := router.Group("/user")
	user.Use(middleware.JWTAuth(jwtManager.(*middleware.JWTManager)))
	{
		user.GET("/profile", h.GetProfile)
		user.PUT("/profile", h.UpdateProfile)

		user.GET("/home/stats", h.GetHomeStats)
		user.GET("/home/activities", h.GetHomeActivities)

		user.GET("/pets", h.GetPets)
		user.POST("/pets", h.CreatePet)
		user.GET("/pets/:id", h.GetPet)
		user.PUT("/pets/:id", h.UpdatePet)
		user.DELETE("/pets/:id", h.DeletePet)

		user.GET("/appointments", h.GetAppointments)
		user.POST("/appointments", h.CreateAppointment)
		user.GET("/appointments/:id", h.GetAppointment)
		user.PUT("/appointments/:id/cancel", h.CancelAppointment)
		user.GET("/appointments/stats", h.GetAppointmentStats)

		user.GET("/orders", h.GetOrders)
		user.POST("/orders", h.CreateOrder)
		user.GET("/orders/:id", h.GetOrder)
		user.POST("/orders/preview", h.PreviewOrder)
		user.POST("/orders/:id/pay", h.PayOrder)
		user.GET("/orders/:id/pay/status", h.GetPaymentStatus)
		user.PUT("/orders/:id/cancel", h.CancelOrder)
		user.POST("/orders/:id/refund", h.ApplyRefund)
		user.PUT("/orders/:id/confirm", h.ConfirmReceipt)
		user.DELETE("/orders/:id", h.DeleteOrder)
		user.PUT("/orders/batch-cancel", h.BatchCancelOrders)
		user.DELETE("/orders/batch-delete", h.BatchDeleteOrders)

		user.GET("/addresses", h.GetAddresses)
		user.POST("/addresses", h.CreateAddress)
		user.PUT("/addresses/:id", h.UpdateAddress)
		user.DELETE("/addresses/:id", h.DeleteAddress)
		user.PUT("/addresses/:id/default", h.SetDefaultAddress)

		user.GET("/reviews", h.GetReviews)
		user.POST("/reviews", h.CreateReview)
		user.PUT("/reviews/:id", h.UpdateReview)
		user.DELETE("/reviews/:id", h.DeleteReview)

		user.GET("/favorites", h.GetFavoriteMerchants)
		user.POST("/favorites", h.AddFavoriteMerchant)
		user.DELETE("/favorites/:id", h.RemoveFavoriteMerchant)
		user.GET("/favorites/services", h.GetFavoriteServices)
		user.POST("/favorites/services", h.AddFavoriteService)
		user.DELETE("/favorites/services/:id", h.RemoveFavoriteService)
		user.POST("/favorites/products", h.AddFavoriteProduct)
		user.DELETE("/favorites/products/:id", h.RemoveFavoriteProduct)
		user.GET("/favorites/products/:id/check", h.CheckFavoriteProduct)

		user.GET("/notifications", h.GetNotifications)
		user.PUT("/notifications/:id/read", h.MarkNotificationRead)
		user.PUT("/notifications/read-all", h.MarkAllNotificationsRead)
		user.PUT("/notifications/batch-read", h.BatchMarkNotificationsRead)
		user.DELETE("/notifications/:id", h.DeleteNotification)
		user.DELETE("/notifications/batch", h.BatchDeleteNotifications)
		user.GET("/notifications/unread-count", h.GetUnreadNotificationCount)

		user.GET("/cart", h.GetCart)
		user.POST("/cart", h.AddToCart)
		user.PUT("/cart", h.UpdateCart)
		user.DELETE("/cart/:id", h.RemoveCartItem)
		user.DELETE("/cart/batch", h.BatchRemoveCartItems)

		user.GET("/services", h.GetPurchasedServices)
		user.GET("/services/purchased", h.GetPurchasedServices)
		user.GET("/services/:id", h.GetServiceDetail)

		user.GET("/search-history", h.GetSearchHistory)
		user.POST("/search-history", h.SaveSearchHistory)
		user.DELETE("/search-history", h.ClearSearchHistory)
	}
}
