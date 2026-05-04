package service

import (
	"time"

	"petshop-go/internal/api/dto/response"
	"petshop-go/internal/repository"
	appError "petshop-go/pkg/errors"
)

type MerchantAppointmentService struct {
	appointmentRepo *repository.AppointmentRepository
}

func NewMerchantAppointmentService(appointmentRepo *repository.AppointmentRepository) *MerchantAppointmentService {
	return &MerchantAppointmentService{appointmentRepo: appointmentRepo}
}

func (s *MerchantAppointmentService) GetAppointments(merchantID uint, page, pageSize, status int) ([]response.AppointmentResponse, int64, error) {
	pagination := &repository.Pagination{Page: page, PageSize: pageSize}
	appointments, total, err := s.appointmentRepo.ListByMerchantID(merchantID, pagination)
	if err != nil {
		return nil, 0, err
	}

	var filtered []response.AppointmentResponse
	for _, a := range appointments {
		if status == 0 || a.Status == status {
			filtered = append(filtered, *response.ToAppointmentResponse(&a))
		}
	}

	return filtered, total, nil
}

func (s *MerchantAppointmentService) UpdateAppointmentStatus(merchantID, appointmentID uint, status int) error {
	appointment, err := s.appointmentRepo.GetByID(appointmentID)
	if err != nil {
		return appError.ErrNotFound
	}
	if appointment.MerchantID != merchantID {
		return appError.ErrForbidden
	}

	appointment.Status = status
	return s.appointmentRepo.Update(appointment)
}

func (s *MerchantAppointmentService) GetRecentAppointments(merchantID uint, limit int) ([]response.AppointmentResponse, error) {
	appointments, _, err := s.appointmentRepo.ListByMerchantID(merchantID, &repository.Pagination{Page: 1, PageSize: limit})
	if err != nil {
		return nil, err
	}

	responses := make([]response.AppointmentResponse, len(appointments))
	for i, a := range appointments {
		responses[i] = *response.ToAppointmentResponse(&a)
	}
	return responses, nil
}

func (s *MerchantAppointmentService) GetAppointmentStats(merchantID uint) (*response.AppointmentStatsResponse, error) {
	appointments, _, err := s.appointmentRepo.ListByMerchantID(merchantID, &repository.Pagination{Page: 1, PageSize: 1000})
	if err != nil {
		return nil, err
	}

	stats := &response.AppointmentStatsResponse{}
	now := time.Now()
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())

	for _, a := range appointments {
		stats.Total++
		switch a.Status {
		case 1:
			stats.Pending++
		case 2:
			stats.Confirmed++
		case 3:
			stats.Completed++
		case 4:
			stats.Cancelled++
		}

		if a.CreatedAt.After(today) || a.CreatedAt.Equal(today) {
			stats.TodayTotal++
			if a.Status == 1 {
				stats.TodayPending++
			}
		}
	}

	weekData := make([]response.RevenueStatsResponse, 7)
	for i := 6; i >= 0; i-- {
		date := now.AddDate(0, 0, -i)
		dayStart := time.Date(date.Year(), date.Month(), date.Day(), 0, 0, 0, 0, date.Location())
		dayEnd := dayStart.AddDate(0, 0, 1)

		weekData[6-i] = response.RevenueStatsResponse{
			Date:            date.Format("2006-01-02"),
			Revenue:         0,
			OrdersCount:     0,
			AppointmentsCount: 0,
		}

		for _, a := range appointments {
			if a.CreatedAt.After(dayStart) && a.CreatedAt.Before(dayEnd) {
				weekData[6-i].AppointmentsCount++
			}
		}
	}
	stats.WeekData = weekData

	return stats, nil
}

func (s *MerchantAppointmentService) ExportAppointmentStats(merchantID uint) (*response.ExportDataResponse, error) {
	return &response.ExportDataResponse{
		DownloadURL: "/api/merchant/appointments/export",
		ExpiresAt:   time.Now().Add(1 * time.Hour),
		FileName:    "appointments_export.csv",
	}, nil
}
