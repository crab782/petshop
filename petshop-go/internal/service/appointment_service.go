package service

import (
	"petshop-go/internal/api/dto/request"
	"petshop-go/internal/api/dto/response"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"
	"petshop-go/pkg/errors"
	"time"
)

type AppointmentService struct {
	appointmentRepo *repository.AppointmentRepository
	serviceRepo     *repository.ServiceRepository
	petRepo         *repository.PetRepository
	merchantRepo    *repository.MerchantRepository
}

func NewAppointmentService(
	appointmentRepo *repository.AppointmentRepository,
	serviceRepo *repository.ServiceRepository,
	petRepo *repository.PetRepository,
	merchantRepo *repository.MerchantRepository,
) *AppointmentService {
	return &AppointmentService{
		appointmentRepo: appointmentRepo,
		serviceRepo:     serviceRepo,
		petRepo:         petRepo,
		merchantRepo:    merchantRepo,
	}
}

func (s *AppointmentService) GetAppointments(userID uint, req *request.AppointmentListRequest) ([]response.AppointmentResponse, int64, error) {
	if req.Page < 1 {
		req.Page = 1
	}
	if req.PageSize < 1 || req.PageSize > 100 {
		req.PageSize = 10
	}

	var appointments []model.Appointment
	var total int64
	var err error

	if req.MerchantID > 0 {
		appointments, total, err = s.appointmentRepo.ListByMerchantID(req.MerchantID, &repository.Pagination{Page: req.Page, PageSize: req.PageSize})
	} else {
		appointments, total, err = s.appointmentRepo.ListByUserID(userID, &repository.Pagination{Page: req.Page, PageSize: req.PageSize})
	}

	if err != nil {
		return nil, 0, err
	}

	var appointmentResponses []response.AppointmentResponse
	for _, apt := range appointments {
		appointmentResponses = append(appointmentResponses, response.AppointmentResponse{
			ID:              apt.ID,
			UserID:          apt.UserID,
			MerchantID:      apt.MerchantID,
			ServiceID:       apt.ServiceID,
			PetID:           apt.PetID,
			AppointmentTime: apt.AppointmentTime,
			Status:          apt.Status,
			TotalPrice:      apt.TotalPrice,
			Notes:           apt.Notes,
			CreatedAt:       apt.CreatedAt,
		})
	}

	return appointmentResponses, total, nil
}

func (s *AppointmentService) CreateAppointment(userID uint, req *request.CreateAppointmentRequest) (*response.AppointmentResponse, error) {
	appointmentTime, err := time.Parse("2006-01-02 15:04:05", req.AppointmentTime)
	if err != nil {
		return nil, errors.ErrBadRequest
	}

	pet, err := s.petRepo.GetByID(req.PetID)
	if err != nil || pet.UserID != userID {
		return nil, errors.ErrNotFound
	}

	merchant, err := s.merchantRepo.GetByID(req.MerchantID)
	if err != nil {
		return nil, errors.ErrNotFound
	}

	service, err := s.serviceRepo.GetByID(req.ServiceID)
	if err != nil {
		return nil, errors.ErrNotFound
	}

	appointment := &model.Appointment{
		UserID:          userID,
		MerchantID:      req.MerchantID,
		ServiceID:       req.ServiceID,
		PetID:           req.PetID,
		AppointmentTime: appointmentTime,
		Status:          1,
		TotalPrice:      req.TotalPrice,
		Notes:           req.Notes,
	}

	if err := s.appointmentRepo.Create(appointment); err != nil {
		return nil, err
	}

	return &response.AppointmentResponse{
		ID:              appointment.ID,
		UserID:          appointment.UserID,
		MerchantID:      appointment.MerchantID,
		ServiceID:       appointment.ServiceID,
		PetID:           appointment.PetID,
		AppointmentTime: appointment.AppointmentTime,
		Status:          appointment.Status,
		TotalPrice:      appointment.TotalPrice,
		Notes:           appointment.Notes,
		CreatedAt:       appointment.CreatedAt,
		MerchantName:    merchant.Name,
		ServiceName:     service.Name,
		PetName:         pet.Name,
	}, nil
}

func (s *AppointmentService) GetAppointment(userID, appointmentID uint) (*response.AppointmentDetailResponse, error) {
	appointment, err := s.appointmentRepo.GetByID(appointmentID)
	if err != nil {
		return nil, errors.ErrNotFound
	}

	if appointment.UserID != userID {
		return nil, errors.ErrForbidden
	}

	merchant, _ := s.merchantRepo.GetByID(appointment.MerchantID)
	service, _ := s.serviceRepo.GetByID(appointment.ServiceID)
	pet, _ := s.petRepo.GetByID(appointment.PetID)

	merchantName := ""
	serviceName := ""
	petName := ""
	if merchant != nil {
		merchantName = merchant.Name
	}
	if service != nil {
		serviceName = service.Name
	}
	if pet != nil {
		petName = pet.Name
	}

	return &response.AppointmentDetailResponse{
		ID:              appointment.ID,
		UserID:          appointment.UserID,
		MerchantID:      appointment.MerchantID,
		ServiceID:       appointment.ServiceID,
		PetID:           appointment.PetID,
		AppointmentTime: appointment.AppointmentTime,
		Status:          appointment.Status,
		TotalPrice:      appointment.TotalPrice,
		Notes:           appointment.Notes,
		CreatedAt:       appointment.CreatedAt,
		UpdatedAt:       appointment.UpdatedAt,
		MerchantName:    merchantName,
		ServiceName:     serviceName,
		PetName:         petName,
	}, nil
}

func (s *AppointmentService) CancelAppointment(userID, appointmentID uint, req *request.CancelAppointmentRequest) error {
	appointment, err := s.appointmentRepo.GetByID(appointmentID)
	if err != nil {
		return errors.ErrNotFound
	}

	if appointment.UserID != userID {
		return errors.ErrForbidden
	}

	if appointment.Status != 1 {
		return errors.ErrBadRequest
	}

	appointment.Status = 5
	if req.Reason != "" {
		appointment.Notes = appointment.Notes + " [Cancel Reason: " + req.Reason + "]"
	}

	return s.appointmentRepo.Update(appointment)
}

func (s *AppointmentService) GetAppointmentStats(userID uint, req *request.AppointmentStatsRequest) (*response.AppointmentStatsResponse, error) {
	appointments, _, err := s.appointmentRepo.ListByUserID(userID, &repository.Pagination{Page: 1, PageSize: 1000})
	if err != nil {
		return nil, err
	}

	var totalAppointments, completedAppointments, cancelledAppointments, pendingAppointments int
	var totalSpent float64
	var thisMonthAppointments int
	thisMonth := time.Now().Month()
	thisYear := time.Now().Year()

	for _, apt := range appointments {
		totalAppointments++
		totalSpent += apt.TotalPrice

		if apt.Status == 2 {
			completedAppointments++
		} else if apt.Status == 5 {
			cancelledAppointments++
		} else if apt.Status == 1 {
			pendingAppointments++
		}

		if apt.AppointmentTime.Month() == thisMonth && apt.AppointmentTime.Year() == thisYear {
			thisMonthAppointments++
			thisMonthSpent += apt.TotalPrice
		}
	}

	return &response.AppointmentStatsResponse{
		TotalAppointments:     totalAppointments,
		CompletedAppointments: completedAppointments,
		CancelledAppointments: cancelledAppointments,
		PendingAppointments:   pendingAppointments,
		TotalSpent:            totalSpent,
		ThisMonthAppointments: thisMonthAppointments,
		ThisMonthSpent:        thisMonthSpent,
	}, nil
}

func (s *AppointmentService) UpdateAppointment(userID, appointmentID uint, req *request.UpdateAppointmentRequest) (*response.AppointmentResponse, error) {
	appointment, err := s.appointmentRepo.GetByID(appointmentID)
	if err != nil {
		return nil, errors.ErrNotFound
	}

	if appointment.UserID != userID {
		return nil, errors.ErrForbidden
	}

	if req.AppointmentTime != "" {
		if parsedTime, err := time.Parse("2006-01-02 15:04:05", req.AppointmentTime); err == nil {
			appointment.AppointmentTime = parsedTime
		}
	}

	if req.Notes != "" {
		appointment.Notes = req.Notes
	}

	if req.Status >= 1 && req.Status <= 10 {
		appointment.Status = req.Status
	}

	if err := s.appointmentRepo.Update(appointment); err != nil {
		return nil, err
	}

	return &response.AppointmentResponse{
		ID:              appointment.ID,
		UserID:          appointment.UserID,
		MerchantID:      appointment.MerchantID,
		ServiceID:       appointment.ServiceID,
		PetID:           appointment.PetID,
		AppointmentTime: appointment.AppointmentTime,
		Status:          appointment.Status,
		TotalPrice:      appointment.TotalPrice,
		Notes:           appointment.Notes,
		CreatedAt:       appointment.CreatedAt,
	}, nil
}

var thisMonthSpent float64

func init() {
	thisMonthSpent = 0
}
