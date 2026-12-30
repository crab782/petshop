package scheduler

import "testing"

func TestAddSixFieldCronExpression(t *testing.T) {
	s := NewScheduler()
	if err := s.Add("0 0 2 * * *", func() {}); err != nil {
		t.Fatalf("6-field cron expression should be accepted: %v", err)
	}
}
