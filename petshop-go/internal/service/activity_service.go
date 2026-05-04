package service

import (
	"errors"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"
	"time"
)

var (
	ErrActivityNotFound = errors.New("activity not found")
)

type ActivityService struct {
	activityRepo *repository.ActivityRepository
}

func NewActivityService(activityRepo *repository.ActivityRepository) *ActivityService {
	return &ActivityService{
		activityRepo: activityRepo,
	}
}

func (s *ActivityService) GetList(p *repository.Pagination, status int) ([]model.Activity, int64, error) {
	if status > 0 {
		return s.activityRepo.ListByStatus(status, p)
	}
	return s.activityRepo.List(p)
}

func (s *ActivityService) GetByID(id uint) (*model.Activity, error) {
	return s.activityRepo.GetByID(id)
}

func (s *ActivityService) Create(activity *model.Activity) error {
	startTime, _ := time.Parse("2006-01-02 15:04:05", activity.StartTime.Format("2006-01-02 15:04:05"))
	endTime, _ := time.Parse("2006-01-02 15:04:05", activity.EndTime.Format("2006-01-02 15:04:05"))
	activity.StartTime = startTime
	activity.EndTime = endTime
	activity.Status = 1
	return s.activityRepo.Create(activity)
}

func (s *ActivityService) Update(id uint, activity *model.Activity) error {
	existing, err := s.activityRepo.GetByID(id)
	if err != nil {
		return ErrActivityNotFound
	}
	existing.Title = activity.Title
	existing.Content = activity.Content
	existing.Type = activity.Type
	existing.StartTime = activity.StartTime
	existing.EndTime = activity.EndTime
	return s.activityRepo.Update(existing)
}

func (s *ActivityService) Delete(id uint) error {
	return s.activityRepo.Delete(id)
}

func (s *ActivityService) UpdateStatus(id uint, status int) error {
	activity, err := s.activityRepo.GetByID(id)
	if err != nil {
		return ErrActivityNotFound
	}
	activity.Status = status
	return s.activityRepo.Update(activity)
}
