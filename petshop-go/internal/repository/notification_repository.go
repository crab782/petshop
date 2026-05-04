package repository

import (
	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type NotificationRepository struct {
	db *gorm.DB
}

func NewNotificationRepository(db *gorm.DB) *NotificationRepository {
	return &NotificationRepository{db: db}
}

func (r *NotificationRepository) Create(notification *model.Notification) error {
	return r.db.Create(notification).Error
}

func (r *NotificationRepository) GetByID(id uint) (*model.Notification, error) {
	var notification model.Notification
	err := r.db.First(&notification, id).Error
	if err != nil {
		return nil, err
	}
	return &notification, nil
}

func (r *NotificationRepository) Update(notification *model.Notification) error {
	return r.db.Save(notification).Error
}

func (r *NotificationRepository) Delete(id uint) error {
	return r.db.Delete(&model.Notification{}, id).Error
}

func (r *NotificationRepository) ListByUserID(userID uint, p *Pagination) ([]model.Notification, int64, error) {
	var notifications []model.Notification
	var total int64

	r.db.Model(&model.Notification{}).Where("user_id = ?", userID).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("user_id = ?", userID).Find(&notifications).Error
	return notifications, total, err
}

func (r *NotificationRepository) List(p *Pagination) ([]model.Notification, int64, error) {
	var notifications []model.Notification
	var total int64

	r.db.Model(&model.Notification{}).Count(&total)
	err := r.db.Scopes(Paginate(p)).Find(&notifications).Error
	return notifications, total, err
}
