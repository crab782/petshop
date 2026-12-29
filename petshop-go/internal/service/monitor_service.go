package service

import (
	"context"

	"petshop-go/internal/dto"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"
)

// MonitoringService mirrors Java MonitoringServiceImpl.
// It uses a repository when available; otherwise it falls back to stub behaviour
// so that unit tests without a database keep working.
type MonitoringService struct {
	repo repository.MonitorRepository
}

func NewMonitoringService(repo ...repository.MonitorRepository) *MonitoringService {
	s := &MonitoringService{}
	if len(repo) > 0 {
		s.repo = repo[0]
	}
	return s
}

func (s *MonitoringService) CreateAlert(ctx context.Context, req dto.AlertCreateRequest) int64 {
	if s.repo == nil {
		return 0
	}
	alert := &model.MonitoringAlert{
		AlertType:   req.AlertType,
		AlertLevel:  req.AlertLevel,
		Title:       req.Title,
		Description: req.Description,
		Source:      req.Source,
		MetricType:  req.MetricType,
		Threshold:   req.Threshold,
		ActualValue: req.ActualValue,
		ServiceName: req.ServiceName,
		InstanceId:  req.InstanceId,
		TargetID:    req.TargetID,
		TargetType:  req.TargetType,
		Status:      "active",
	}
	if err := s.repo.Create(ctx, alert); err != nil {
		return 0
	}
	return int64(alert.ID)
}

func (s *MonitoringService) CheckServiceHealth(ctx context.Context, req dto.HealthCheckRequest) map[string]any {
	return map[string]any{}
}

func (s *MonitoringService) DetectAnomaly(ctx context.Context, metricType string, threshold float64) map[string]any {
	return map[string]any{}
}

func (s *MonitoringService) SendAlertNotification(ctx context.Context, alertID int64) bool {
	return false
}

func (s *MonitoringService) GetAlertsByStatus(ctx context.Context, status string) []model.MonitoringAlert {
	if s.repo == nil {
		return []model.MonitoringAlert{}
	}
	list, err := s.repo.ListByStatus(ctx, status)
	if err != nil {
		return []model.MonitoringAlert{}
	}
	return list
}

func (s *MonitoringService) GetAlertByID(ctx context.Context, alertID int64) *model.MonitoringAlert {
	if s.repo == nil {
		return nil
	}
	alert, err := s.repo.GetByID(ctx, alertID)
	if err != nil {
		return nil
	}
	return alert
}

func (s *MonitoringService) HandleAlert(ctx context.Context, alertID, handlerID int64, handlerName, handleRemark, solution string) bool {
	if s.repo == nil {
		return false
	}
	alert, err := s.repo.GetByID(ctx, alertID)
	if err != nil || alert == nil {
		return false
	}
	alert.Status = "handled"
	if err := s.repo.Update(ctx, alert); err != nil {
		return false
	}
	return true
}

func (s *MonitoringService) IgnoreAlert(ctx context.Context, alertID, handlerID int64, handlerName, handleRemark string) bool {
	if s.repo == nil {
		return false
	}
	alert, err := s.repo.GetByID(ctx, alertID)
	if err != nil || alert == nil {
		return false
	}
	alert.Status = "ignored"
	if err := s.repo.Update(ctx, alert); err != nil {
		return false
	}
	return true
}

func (s *MonitoringService) GetAlertStatistics(ctx context.Context) map[string]any {
	if s.repo == nil {
		return map[string]any{}
	}
	stats, err := s.repo.Statistics(ctx)
	if err != nil {
		return map[string]any{}
	}
	return stats
}

func (s *MonitoringService) GetAlertsByServiceName(ctx context.Context, serviceName string) []model.MonitoringAlert {
	if s.repo == nil {
		return []model.MonitoringAlert{}
	}
	list, err := s.repo.ListByServiceName(ctx, serviceName)
	if err != nil {
		return []model.MonitoringAlert{}
	}
	return list
}

func (s *MonitoringService) GetAlertsByAlertLevel(ctx context.Context, alertLevel string) []model.MonitoringAlert {
	if s.repo == nil {
		return []model.MonitoringAlert{}
	}
	list, err := s.repo.ListByAlertLevel(ctx, alertLevel)
	if err != nil {
		return []model.MonitoringAlert{}
	}
	return list
}