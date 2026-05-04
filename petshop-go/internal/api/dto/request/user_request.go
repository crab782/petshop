package request

type UserProfileRequest struct {
	Username string `json:"username" binding:"omitempty,min=3,max=50"`
	Phone    string `json:"phone" binding:"omitempty,e164"`
	Email    string `json:"email" binding:"omitempty,email"`
	Avatar   string `json:"avatar" binding:"omitempty,max=500"`
	Gender   int    `json:"gender" binding:"omitempty,min=0,max=2"`
	Birthday string `json:"birthday" binding:"omitempty"`
}

type HomeStatsRequest struct {
	Period string `form:"period" binding:"omitempty,oneof=day week month year"`
}

type HomeActivitiesRequest struct {
	Page     int `form:"page" binding:"omitempty,min=1"`
	PageSize int `form:"page_size" binding:"omitempty,min=1,max=50"`
}

type PurchasedServicesRequest struct {
	Page     int `form:"page" binding:"omitempty,min=1"`
	PageSize int `form:"page_size" binding:"omitempty,min=1,max=100"`
}
