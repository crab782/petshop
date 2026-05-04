package request

type MarkNotificationReadRequest struct {
	IsRead int `json:"is_read" binding:"omitempty,min=0,max=1"`
}

type BatchMarkNotificationReadRequest struct {
	NotificationIDs []uint `json:"notification_ids" binding:"required,min=1,dive"`
}

type BatchDeleteNotificationRequest struct {
	NotificationIDs []uint `json:"notification_ids" binding:"required,min=1,dive"`
}

type NotificationListRequest struct {
	IsRead int `form:"is_read" binding:"omitempty,min=0,max=1"`
	Type   int `form:"type" binding:"omitempty,min=1,max=10"`
	Page   int `form:"page" binding:"omitempty,min=1"`
	PageSize int `form:"page_size" binding:"omitempty,min=1,max=100"`
}
