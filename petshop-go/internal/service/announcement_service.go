package service

import (
	"errors"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"
	"time"
)

var (
	ErrAnnouncementNotFound = errors.New("announcement not found")
)

type AnnouncementService struct {
	announcementRepo *repository.AnnouncementRepository
}

func NewAnnouncementService(announcementRepo *repository.AnnouncementRepository) *AnnouncementService {
	return &AnnouncementService{
		announcementRepo: announcementRepo,
	}
}

func (s *AnnouncementService) GetList(p *repository.Pagination, status int) ([]model.Announcement, int64, error) {
	if status > 0 {
		return s.announcementRepo.ListByStatus(status, p)
	}
	return s.announcementRepo.List(p)
}

func (s *AnnouncementService) GetByID(id uint) (*model.Announcement, error) {
	return s.announcementRepo.GetByID(id)
}

func (s *AnnouncementService) Create(announcement *model.Announcement) error {
	return s.announcementRepo.Create(announcement)
}

func (s *AnnouncementService) Update(id uint, req *model.Announcement) error {
	existing, err := s.announcementRepo.GetByID(id)
	if err != nil {
		return ErrAnnouncementNotFound
	}
	existing.Title = req.Title
	existing.Content = req.Content
	existing.Status = req.Status
	return s.announcementRepo.Update(existing)
}

func (s *AnnouncementService) Delete(id uint) error {
	return s.announcementRepo.Delete(id)
}

func (s *AnnouncementService) Publish(id uint) error {
	announcement, err := s.announcementRepo.GetByID(id)
	if err != nil {
		return ErrAnnouncementNotFound
	}
	announcement.Status = 2
	announcement.PublishTime = time.Now()
	return s.announcementRepo.Update(announcement)
}

func (s *AnnouncementService) Unpublish(id uint) error {
	announcement, err := s.announcementRepo.GetByID(id)
	if err != nil {
		return ErrAnnouncementNotFound
	}
	announcement.Status = 1
	return s.announcementRepo.Update(announcement)
}

func (s *AnnouncementService) BatchPublish(ids []uint) error {
	for _, id := range ids {
		if err := s.Publish(id); err != nil {
			return err
		}
	}
	return nil
}

func (s *AnnouncementService) BatchUnpublish(ids []uint) error {
	for _, id := range ids {
		if err := s.Unpublish(id); err != nil {
			return err
		}
	}
	return nil
}

func (s *AnnouncementService) BatchDelete(ids []uint) error {
	for _, id := range ids {
		if err := s.announcementRepo.Delete(id); err != nil {
			return err
		}
	}
	return nil
}
