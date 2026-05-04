package repository

import (
	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type TaskRepository struct {
	db *gorm.DB
}

func NewTaskRepository(db *gorm.DB) *TaskRepository {
	return &TaskRepository{db: db}
}

func (r *TaskRepository) Create(task *model.Task) error {
	return r.db.Create(task).Error
}

func (r *TaskRepository) GetByID(id uint) (*model.Task, error) {
	var task model.Task
	err := r.db.First(&task, id).Error
	if err != nil {
		return nil, err
	}
	return &task, nil
}

func (r *TaskRepository) Update(task *model.Task) error {
	return r.db.Save(task).Error
}

func (r *TaskRepository) Delete(id uint) error {
	return r.db.Delete(&model.Task{}, id).Error
}

func (r *TaskRepository) List(p *Pagination) ([]model.Task, int64, error) {
	var tasks []model.Task
	var total int64

	r.db.Model(&model.Task{}).Count(&total)
	err := r.db.Scopes(Paginate(p)).Find(&tasks).Error
	return tasks, total, err
}

func (r *TaskRepository) ListByStatus(status int, p *Pagination) ([]model.Task, int64, error) {
	var tasks []model.Task
	var total int64

	r.db.Model(&model.Task{}).Where("status = ?", status).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("status = ?", status).Find(&tasks).Error
	return tasks, total, err
}
