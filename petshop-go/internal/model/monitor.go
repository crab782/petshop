package model

import "time"

// MonitoringAlert maps table `monitoring_alert` (Java entity MonitoringAlert).
type MonitoringAlert struct {
	ID          uint      `gorm:"column:id;primaryKey;autoIncrement" json:"id"`
	AlertType   string    `gorm:"column:alert_type" json:"alertType"`
	AlertLevel  string    `gorm:"column:alert_level" json:"alertLevel"`
	Title       string    `gorm:"column:title" json:"title"`
	Description string    `gorm:"column:description" json:"description"`
	Source      string    `gorm:"column:source" json:"source"`
	MetricType  string    `gorm:"column:metric_type" json:"metricType"`
	Threshold   float64   `gorm:"column:threshold" json:"threshold"`
	ActualValue float64   `gorm:"column:actual_value" json:"actualValue"`
	ServiceName string    `gorm:"column:service_name" json:"serviceName"`
	InstanceId  string    `gorm:"column:instance_id" json:"instanceId"`
	TargetID    uint      `gorm:"column:target_id" json:"targetId"`
	TargetType  string    `gorm:"column:target_type" json:"targetType"`
	Status      string    `gorm:"column:status" json:"status"`
	CreatedAt   time.Time `gorm:"column:created_at" json:"createdAt"`
	UpdatedAt   time.Time `gorm:"column:updated_at" json:"updatedAt"`
}

func (MonitoringAlert) TableName() string { return "monitoring_alert" }
