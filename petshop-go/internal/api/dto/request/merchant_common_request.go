package request

type AppointmentListRequest struct {
	Page     int    `form:"page" binding:"omitempty,min=1"`
	PageSize int    `form:"page_size" binding:"omitempty,min=1,max=100"`
	Status   int    `form:"status"`
}

type AppointmentStatusRequest struct {
	Status int `json:"status" binding:"required,oneof=1 2 3 4 5"`
}

type ReviewListRequest struct {
	Page     int    `form:"page" binding:"omitempty,min=1"`
	PageSize int    `form:"page_size" binding:"omitempty,min=1,max=100"`
	Rating   int    `form:"rating"`
}

type ReviewReplyRequest struct {
	Reply string `json:"reply" binding:"required,min=1"`
}

type CategoryCreateRequest struct {
	Name      string `json:"name" binding:"required,min=1,max=50"`
	ParentID  uint   `json:"parent_id"`
	SortOrder int    `json:"sort_order"`
}

type CategoryUpdateRequest struct {
	Name      string `json:"name" binding:"required,min=1,max=50"`
	ParentID  uint   `json:"parent_id"`
	SortOrder int    `json:"sort_order"`
}

type CategoryStatusRequest struct {
	Status int `json:"status" binding:"required,oneof=0 1"`
}

type CategoryBatchStatusRequest struct {
	IDs     []uint `json:"ids" binding:"required,min=1"`
	Status  int    `json:"status" binding:"required,oneof=0 1"`
}

type CategoryBatchDeleteRequest struct {
	IDs []uint `json:"ids" binding:"required,min=1"`
}

type ChangePasswordRequest struct {
	OldPassword string `json:"old_password" binding:"required"`
	NewPassword string `json:"new_password" binding:"required,min=6"`
}

type BindPhoneRequest struct {
	Phone      string `json:"phone" binding:"required"`
	VerifyCode string `json:"verify_code" binding:"required"`
}

type BindEmailRequest struct {
	Email      string `json:"email" binding:"required,email"`
	VerifyCode string `json:"verify_code" binding:"required"`
}

type SendVerifyCodeRequest struct {
	Type string `json:"type" binding:"required,oneof=phone email"`
	Target string `json:"target" binding:"required"`
}
