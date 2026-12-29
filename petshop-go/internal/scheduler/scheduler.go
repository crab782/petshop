package scheduler

import (
	"log"

	"github.com/robfig/cron/v3"
)

type Scheduler struct {
	c *cron.Cron
}

func NewScheduler() *Scheduler {
	return &Scheduler{c: cron.New()}
}

func (s *Scheduler) Add(spec string, job func()) error {
	_, err := s.c.AddFunc(spec, job)
	return err
}

func (s *Scheduler) Start() {
	s.c.Start()
	log.Println("scheduler started")
}

func (s *Scheduler) Stop() {
	s.c.Stop()
}
