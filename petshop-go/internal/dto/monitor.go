package dto

// AlertCreateRequest mirrors Java dto.AlertCreateRequest.
type AlertCreateRequest struct {
	AlertType             string  `json:"alertType" binding:"required"`
	AlertLevel            string  `json:"alertLevel" binding:"required"`
	Title                 string  `json:"title" binding:"required"`
	Description           string  `json:"description"`
	Source                string  `json:"source"`
	MetricType            string  `json:"metricType"`
	Threshold             float64 `json:"threshold"`
	ActualValue           float64 `json:"actualValue"`
	ServiceName           string  `json:"serviceName"`
	InstanceId            string  `json:"instanceId"`
	TargetID              uint    `json:"targetId"`
	TargetType            string  `json:"targetType"`
	NotificationMethod    string  `json:"notificationMethod"`
	NotificationRecipient string  `json:"notificationRecipient"`
}

// HealthCheckRequest mirrors Java dto.HealthCheckRequest.
type HealthCheckRequest struct {
	ServiceName string `json:"serviceName" binding:"required"`
	InstanceId  string `json:"instanceId"`
	CheckType   string `json:"checkType"`
	CheckItems  string `json:"checkItems"`
	Timeout     int    `json:"timeout"`
	Detailed    *bool  `json:"detailed"`
}
