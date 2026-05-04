package service

import (
	"errors"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"
	"time"
)

var (
	ErrTaskNotFound = errors.New("task not found")
)

type TaskService struct {
	taskRepo *repository.TaskRepository
}

func NewTaskService(taskRepo *repository.TaskRepository) *TaskService {
	return &TaskService{
		taskRepo: taskRepo,
	}
}

func (s *TaskService) GetList(p *repository.Pagination, status int) ([]model.Task, int64, error) {
	if status > 0 {
		return s.taskRepo.ListByStatus(status, p)
	}
	return s.taskRepo.List(p)
}

func (s *TaskService) GetByID(id uint) (*model.Task, error) {
	return s.taskRepo.GetByID(id)
}

func (s *TaskService) Create(task *model.Task) error {
	task.Status = 1
	return s.taskRepo.Create(task)
}

func (s *TaskService) Update(id uint, task *model.Task) error {
	existing, err := s.taskRepo.GetByID(id)
	if err != nil {
		return ErrTaskNotFound
	}
	existing.Title = task.Title
	existing.Type = task.Type
	existing.ExecuteTime = task.ExecuteTime
	return s.taskRepo.Update(existing)
}

func (s *TaskService) Delete(id uint) error {
	return s.taskRepo.Delete(id)
}

func (s *TaskService) Execute(id uint) (string, error) {
	task, err := s.taskRepo.GetByID(id)
	if err != nil {
		return "", ErrTaskNotFound
	}

	executeTime, _ := time.Parse("2006-01-02 15:04:05", task.ExecuteTime.Format("2006-01-02 15:04:05"))
	if time.Now().Before(executeTime) {
		return "", errors.New("task execution time has not reached")
	}

	result := "Task executed successfully at " + time.Now().Format("2006-01-02 15:04:05")
	task.Status = 2
	task.Result = result
	s.taskRepo.Update(task)

	return result, nil
}
