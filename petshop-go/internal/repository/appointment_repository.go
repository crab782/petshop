package repository

import (
	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type AppointmentRepository struct {
	db *gorm.DB
}

func NewAppointmentRepository(db *gorm.DB) *AppointmentRepository {
	return &AppointmentRepository{db: db}
}

func (r *AppointmentRepository) Create(appointment *model.Appointment) error {
	return r.db.Create(appointment).Error
}

func (r *AppointmentRepository) GetByID(id uint) (*model.Appointment, error) {
	var appointment model.Appointment
	err := r.db.First(&appointment, id).Error
	if err != nil {
		return nil, err
	}
	return &appointment, nil
}

func (r *AppointmentRepository) Update(appointment *model.Appointment) error {
	return r.db.Save(appointment).Error
}

func (r *AppointmentRepository) Delete(id uint) error {
	return r.db.Delete(&model.Appointment{}, id).Error
}

func (r *AppointmentRepository) ListByUserID(userID uint, p *Pagination) ([]model.Appointment, int64, error) {
	var appointments []model.Appointment
	var total int64

	r.db.Model(&model.Appointment{}).Where("user_id = ?", userID).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("user_id = ?", userID).Find(&appointments).Error
	return appointments, total, err
}

func (r *AppointmentRepository) ListByMerchantID(merchantID uint, p *Pagination) ([]model.Appointment, int64, error) {
	var appointments []model.Appointment
	var total int64

	r.db.Model(&model.Appointment{}).Where("merchant_id = ?", merchantID).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("merchant_id = ?", merchantID).Find(&appointments).Error
	return appointments, total, err
}

func (r *AppointmentRepository) List(p *Pagination) ([]model.Appointment, int64, error) {
	var appointments []model.Appointment
	var total int64

	r.db.Model(&model.Appointment{}).Count(&total)
	err := r.db.Scopes(Paginate(p)).Find(&appointments).Error
	return appointments, total, err
}
