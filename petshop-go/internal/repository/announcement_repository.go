package repository

import (
	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type AnnouncementRepository struct {
	db *gorm.DB
}

func NewAnnouncementRepository(db *gorm.DB) *AnnouncementRepository {
	return &AnnouncementRepository{db: db}
}

func (r *AnnouncementRepository) Create(announcement *model.Announcement) error {
	return r.db.Create(announcement).Error
}

func (r *AnnouncementRepository) GetByID(id uint) (*model.Announcement, error) {
	var announcement model.Announcement
	err := r.db.First(&announcement, id).Error
	if err != nil {
		return nil, err
	}
	return &announcement, nil
}

func (r *AnnouncementRepository) Update(announcement *model.Announcement) error {
	return r.db.Save(announcement).Error
}

func (r *AnnouncementRepository) Delete(id uint) error {
	return r.db.Delete(&model.Announcement{}, id).Error
}

func (r *AnnouncementRepository) List(p *Pagination) ([]model.Announcement, int64, error) {
	var announcements []model.Announcement
	var total int64

	r.db.Model(&model.Announcement{}).Count(&total)
	err := r.db.Scopes(Paginate(p)).Find(&announcements).Error
	return announcements, total, err
}

func (r *AnnouncementRepository) ListByStatus(status int, p *Pagination) ([]model.Announcement, int64, error) {
	var announcements []model.Announcement
	var total int64

	r.db.Model(&model.Announcement{}).Where("status = ?", status).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("status = ?", status).Find(&announcements).Error
	return announcements, total, err
}
