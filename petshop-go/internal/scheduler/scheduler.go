package scheduler

import (
	"log"

	"github.com/robfig/cron/v3"
)

type Scheduler struct {
	c *cron.Cron
}

// NewScheduler uses 6-field cron expressions (seconds first), matching Java/Spring cron.
func NewScheduler() *Scheduler {
	return &Scheduler{c: cron.New(cron.WithSeconds())}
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
