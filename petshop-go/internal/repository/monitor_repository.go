package repository

import (
	"context"

	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type MonitorRepository interface {
	Create(ctx context.Context, alert *model.MonitoringAlert) error
	GetByID(ctx context.Context, id int64) (*model.MonitoringAlert, error)
	ListByStatus(ctx context.Context, status string) ([]model.MonitoringAlert, error)
	ListByServiceName(ctx context.Context, name string) ([]model.MonitoringAlert, error)
	ListByAlertLevel(ctx context.Context, level string) ([]model.MonitoringAlert, error)
	Update(ctx context.Context, alert *model.MonitoringAlert) error
	Statistics(ctx context.Context) (map[string]any, error)
}

type gormMonitorRepository struct {
	db *gorm.DB
}

func NewMonitorRepository(db *gorm.DB) MonitorRepository {
	return &gormMonitorRepository{db: db}
}

func (r *gormMonitorRepository) Create(ctx context.Context, alert *model.MonitoringAlert) error {
	return r.db.WithContext(ctx).Create(alert).Error
}

func (r *gormMonitorRepository) GetByID(ctx context.Context, id int64) (*model.MonitoringAlert, error) {
	var out model.MonitoringAlert
	err := r.db.WithContext(ctx).First(&out, id).Error
	if err != nil {
		if err == gorm.ErrRecordNotFound {
			return nil, nil
		}
		return nil, err
	}
	return &out, nil
}

func (r *gormMonitorRepository) ListByStatus(ctx context.Context, status string) ([]model.MonitoringAlert, error) {
	var out []model.MonitoringAlert
	err := r.db.WithContext(ctx).Where("status = ?", status).Find(&out).Error
	return out, err
}

func (r *gormMonitorRepository) ListByServiceName(ctx context.Context, name string) ([]model.MonitoringAlert, error) {
	var out []model.MonitoringAlert
	err := r.db.WithContext(ctx).Where("service_name = ?", name).Find(&out).Error
	return out, err
}

func (r *gormMonitorRepository) ListByAlertLevel(ctx context.Context, level string) ([]model.MonitoringAlert, error) {
	var out []model.MonitoringAlert
	err := r.db.WithContext(ctx).Where("alert_level = ?", level).Find(&out).Error
	return out, err
}

func (r *gormMonitorRepository) Update(ctx context.Context, alert *model.MonitoringAlert) error {
	return r.db.WithContext(ctx).Save(alert).Error
}

func (r *gormMonitorRepository) Statistics(ctx context.Context) (map[string]any, error) {
	var total int64
	if err := r.db.WithContext(ctx).Model(&model.MonitoringAlert{}).Count(&total).Error; err != nil {
		return nil, err
	}
	return map[string]any{"total": total}, nil
}
