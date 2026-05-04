package service

import (
	"petshop-go/internal/api/dto/request"
	"petshop-go/internal/api/dto/response"
	"petshop-go/internal/repository"
	"petshop-go/pkg/errors"
)

type UserService struct {
	userRepo         *repository.UserRepository
	petRepo          *repository.PetRepository
	addressRepo      *repository.AddressRepository
	orderRepo        *repository.OrderRepository
	appointmentRepo  *repository.AppointmentRepository
	reviewRepo       *repository.ReviewRepository
	favoriteRepo     *repository.FavoriteRepository
	cartRepo         *repository.CartRepository
	notificationRepo *repository.NotificationRepository
	searchHistoryRepo *repository.SearchHistoryRepository
}

func NewUserService(
	userRepo *repository.UserRepository,
	petRepo *repository.PetRepository,
	addressRepo *repository.AddressRepository,
	orderRepo *repository.OrderRepository,
	appointmentRepo *repository.AppointmentRepository,
	reviewRepo *repository.ReviewRepository,
	favoriteRepo *repository.FavoriteRepository,
	cartRepo *repository.CartRepository,
	notificationRepo *repository.NotificationRepository,
	searchHistoryRepo *repository.SearchHistoryRepository,
) *UserService {
	return &UserService{
		userRepo:         userRepo,
		petRepo:          petRepo,
		addressRepo:      addressRepo,
		orderRepo:        orderRepo,
		appointmentRepo:  appointmentRepo,
		reviewRepo:       reviewRepo,
		favoriteRepo:     favoriteRepo,
		cartRepo:         cartRepo,
		notificationRepo: notificationRepo,
		searchHistoryRepo: searchHistoryRepo,
	}
}

func (s *UserService) GetProfile(userID uint) (*response.UserProfileResponse, error) {
	user, err := s.userRepo.GetByID(userID)
	if err != nil {
		return nil, errors.ErrNotFound
	}

	pets, _, _ := s.petRepo.ListByUserID(userID, &repository.Pagination{Page: 1, PageSize: 1})
	orders, _, _ := s.orderRepo.ListByUserID(userID, &repository.Pagination{Page: 1, PageSize: 1})

	return &response.UserProfileResponse{
		ID:         user.ID,
		Username:   user.Username,
		Phone:      user.Phone,
		Email:      user.Email,
		Avatar:     user.Avatar,
		Status:     user.Status,
		Gender:     user.Gender,
		Birthday:   user.Birthday.Format("2006-01-02"),
		PetCount:   len(pets),
		OrderCount: len(orders),
	}, nil
}

func (s *UserService) UpdateProfile(userID uint, req *request.UserProfileRequest) (*response.UserProfileResponse, error) {
	user, err := s.userRepo.GetByID(userID)
	if err != nil {
		return nil, errors.ErrNotFound
	}

	if req.Username != "" {
		user.Username = req.Username
	}
	if req.Phone != "" {
		user.Phone = req.Phone
	}
	if req.Email != "" {
		user.Email = req.Email
	}
	if req.Avatar != "" {
		user.Avatar = req.Avatar
	}
	if req.Gender != 0 {
		user.Gender = req.Gender
	}

	if err := s.userRepo.Update(user); err != nil {
		return nil, err
	}

	return &response.UserProfileResponse{
		ID:        user.ID,
		Username:  user.Username,
		Phone:     user.Phone,
		Email:     user.Email,
		Avatar:    user.Avatar,
		Status:    user.Status,
		Gender:    user.Gender,
		Birthday:  user.Birthday.Format("2006-01-02"),
		PetCount:  0,
	}, nil
}

func (s *UserService) GetHomeStats(userID uint, req *request.HomeStatsRequest) (*response.HomeStatsResponse, error) {
	_, totalPets, _ := s.petRepo.ListByUserID(userID, &repository.Pagination{Page: 1, PageSize: 1})
	orders, _, _ := s.orderRepo.ListByUserID(userID, &repository.Pagination{Page: 1, PageSize: 100})
	appointments, _, _ := s.appointmentRepo.ListByUserID(userID, &repository.Pagination{Page: 1, PageSize: 100})

	var totalSpent float64
	var pendingPayments, pendingAppointments int

	for _, order := range orders {
		if order.Status == 2 {
			pendingPayments++
		}
		totalSpent += order.TotalPrice
	}

	for _, apt := range appointments {
		if apt.Status == 1 {
			pendingAppointments++
		}
	}

	return &response.HomeStatsResponse{
		PetCount:              totalPets,
		OrderCount:            len(orders),
		AppointmentCount:      len(appointments),
		TotalSpent:            totalSpent,
		PendingPayments:       pendingPayments,
		PendingAppointments:   pendingAppointments,
	}, nil
}

func (s *UserService) GetHomeActivities(userID uint, req *request.HomeActivitiesRequest) ([]response.ActivityResponse, error) {
	if req.Page < 1 {
		req.Page = 1
	}
	if req.PageSize < 1 || req.PageSize > 50 {
		req.PageSize = 10
	}

	return []response.ActivityResponse{}, nil
}

func (s *UserService) GetPets(userID uint, req *request.PetListRequest) ([]response.PetResponse, int64, error) {
	if req.Page < 1 {
		req.Page = 1
	}
	if req.PageSize < 1 || req.PageSize > 100 {
		req.PageSize = 10
	}

	pets, total, err := s.petRepo.ListByUserID(userID, &repository.Pagination{Page: req.Page, PageSize: req.PageSize})
	if err != nil {
		return nil, 0, err
	}

	var petResponses []response.PetResponse
	for _, pet := range pets {
		petResponses = append(petResponses, response.PetResponse{
			ID:          pet.ID,
			UserID:      pet.UserID,
			Name:        pet.Name,
			Type:        pet.Type,
			Breed:       pet.Breed,
			Age:         pet.Age,
			Gender:      pet.Gender,
			Avatar:      pet.Avatar,
			Description: pet.Description,
			CreatedAt:   pet.CreatedAt,
		})
	}

	return petResponses, total, nil
}

func (s *UserService) CreatePet(userID uint, req *request.CreatePetRequest) (*response.PetResponse, error) {
	pet := &repository.Pet{
		UserID:      userID,
		Name:        req.Name,
		Type:        req.Type,
		Breed:       req.Breed,
		Age:         req.Age,
		Gender:      req.Gender,
		Avatar:      req.Avatar,
		Description: req.Description,
	}

	if err := s.petRepo.Create(pet); err != nil {
		return nil, err
	}

	return &response.PetResponse{
		ID:          pet.ID,
		UserID:      pet.UserID,
		Name:        pet.Name,
		Type:        pet.Type,
		Breed:       pet.Breed,
		Age:         pet.Age,
		Gender:      pet.Gender,
		Avatar:      pet.Avatar,
		Description: pet.Description,
		CreatedAt:   pet.CreatedAt,
	}, nil
}

func (s *UserService) GetPet(userID, petID uint) (*response.PetDetailResponse, error) {
	pet, err := s.petRepo.GetByID(petID)
	if err != nil {
		return nil, errors.ErrNotFound
	}

	if pet.UserID != userID {
		return nil, errors.ErrForbidden
	}

	return &response.PetDetailResponse{
		ID:               pet.ID,
		UserID:           pet.UserID,
		Name:             pet.Name,
		Type:             pet.Type,
		Breed:            pet.Breed,
		Age:              pet.Age,
		Gender:           pet.Gender,
		Avatar:           pet.Avatar,
		Description:      pet.Description,
		CreatedAt:        pet.CreatedAt,
		UpdatedAt:        pet.UpdatedAt,
		AppointmentCount: 0,
		OrderCount:       0,
	}, nil
}

func (s *UserService) UpdatePet(userID, petID uint, req *request.UpdatePetRequest) (*response.PetResponse, error) {
	pet, err := s.petRepo.GetByID(petID)
	if err != nil {
		return nil, errors.ErrNotFound
	}

	if pet.UserID != userID {
		return nil, errors.ErrForbidden
	}

	if req.Name != "" {
		pet.Name = req.Name
	}
	if req.Type != "" {
		pet.Type = req.Type
	}
	if req.Breed != "" {
		pet.Breed = req.Breed
	}
	if req.Age >= 0 {
		pet.Age = req.Age
	}
	if req.Gender >= 0 {
		pet.Gender = req.Gender
	}
	if req.Avatar != "" {
		pet.Avatar = req.Avatar
	}
	if req.Description != "" {
		pet.Description = req.Description
	}

	if err := s.petRepo.Update(pet); err != nil {
		return nil, err
	}

	return &response.PetResponse{
		ID:          pet.ID,
		UserID:      pet.UserID,
		Name:        pet.Name,
		Type:        pet.Type,
		Breed:       pet.Breed,
		Age:         pet.Age,
		Gender:      pet.Gender,
		Avatar:      pet.Avatar,
		Description: pet.Description,
		CreatedAt:   pet.CreatedAt,
	}, nil
}

func (s *UserService) DeletePet(userID, petID uint) error {
	pet, err := s.petRepo.GetByID(petID)
	if err != nil {
		return errors.ErrNotFound
	}

	if pet.UserID != userID {
		return errors.ErrForbidden
	}

	return s.petRepo.Delete(petID)
}

func (s *UserService) GetAddresses(userID uint) ([]response.AddressResponse, error) {
	return []response.AddressResponse{}, nil
}

func (s *UserService) CreateAddress(userID uint, req *request.CreateAddressRequest) (*response.AddressResponse, error) {
	return nil, nil
}

func (s *UserService) UpdateAddress(userID, addressID uint, req *request.UpdateAddressRequest) (*response.AddressResponse, error) {
	return nil, nil
}

func (s *UserService) DeleteAddress(userID, addressID uint) error {
	return nil
}

func (s *UserService) SetDefaultAddress(userID, addressID uint, req *request.SetDefaultAddressRequest) error {
	return nil
}

func (s *UserService) GetReviews(userID uint, req *request.ReviewListRequest) ([]response.ReviewResponse, int64, error) {
	return nil, 0, nil
}

func (s *UserService) CreateReview(userID uint, req *request.CreateReviewRequest) (*response.ReviewResponse, error) {
	return nil, nil
}

func (s *UserService) UpdateReview(userID, reviewID uint, req *request.UpdateReviewRequest) (*response.ReviewResponse, error) {
	return nil, nil
}

func (s *UserService) DeleteReview(userID, reviewID uint) error {
	return nil
}

func (s *UserService) GetFavoriteMerchants(userID uint, req *request.FavoriteListRequest) ([]response.FavoriteMerchantResponse, int64, error) {
	return nil, 0, nil
}

func (s *UserService) AddFavoriteMerchant(userID uint, req *request.AddFavoriteMerchantRequest) error {
	return nil
}

func (s *UserService) RemoveFavoriteMerchant(userID, favoriteID uint) error {
	return nil
}

func (s *UserService) GetFavoriteServices(userID uint, req *request.FavoriteListRequest) ([]response.FavoriteServiceResponse, int64, error) {
	return nil, 0, nil
}

func (s *UserService) AddFavoriteService(userID uint, req *request.AddFavoriteServiceRequest) error {
	return nil
}

func (s *UserService) RemoveFavoriteService(userID, favoriteID uint) error {
	return nil
}

func (s *UserService) AddFavoriteProduct(userID uint, req *request.AddFavoriteProductRequest) error {
	return nil
}

func (s *UserService) RemoveFavoriteProduct(userID, favoriteID uint) error {
	return nil
}

func (s *UserService) CheckFavoriteProduct(userID, productID uint) (bool, error) {
	return false, nil
}

func (s *UserService) GetNotifications(userID uint, req *request.NotificationListRequest) ([]response.NotificationResponse, int64, error) {
	return nil, 0, nil
}

func (s *UserService) MarkNotificationRead(userID, notificationID uint) error {
	return nil
}

func (s *UserService) MarkAllNotificationsRead(userID uint) error {
	return nil
}

func (s *UserService) BatchMarkNotificationsRead(userID uint, req *request.BatchMarkNotificationReadRequest) error {
	return nil
}

func (s *UserService) DeleteNotification(userID, notificationID uint) error {
	return nil
}

func (s *UserService) BatchDeleteNotifications(userID uint, req *request.BatchDeleteNotificationRequest) error {
	return nil
}

func (s *UserService) GetUnreadNotificationCount(userID uint) (*response.UnreadCountResponse, error) {
	return &response.UnreadCountResponse{Count: 0}, nil
}

func (s *UserService) GetCart(userID uint) (*response.CartListResponse, error) {
	return nil, nil
}

func (s *UserService) AddToCart(userID uint, req *request.AddToCartRequest) error {
	return nil
}

func (s *UserService) UpdateCart(userID uint, req *request.UpdateCartRequest) error {
	return nil
}

func (s *UserService) RemoveCartItem(userID, cartID uint) error {
	return nil
}

func (s *UserService) BatchRemoveCartItems(userID uint, req *request.BatchRemoveCartRequest) error {
	return nil
}

func (s *UserService) GetPurchasedServices(userID uint, req *request.PurchasedServicesRequest) ([]response.ServiceResponse, int64, error) {
	return nil, 0, nil
}

func (s *UserService) GetServiceDetail(userID, serviceID uint) (*response.ServiceResponse, error) {
	return nil, nil
}

func (s *UserService) GetSearchHistory(userID uint, req *request.SearchHistoryListRequest) ([]response.SearchHistoryResponse, int64, error) {
	return nil, 0, nil
}

func (s *UserService) SaveSearchHistory(userID uint, req *request.SaveSearchHistoryRequest) error {
	return nil
}

func (s *UserService) ClearSearchHistory(userID uint) error {
	return nil
}
