package request

type CreatePetRequest struct {
	Name        string `json:"name" binding:"required,min=1,max=50"`
	Type        string `json:"type" binding:"omitempty,max=50"`
	Breed       string `json:"breed" binding:"omitempty,max=50"`
	Age         int    `json:"age" binding:"omitempty,min=0,max=30"`
	Gender      int    `json:"gender" binding:"omitempty,min=0,max=2"`
	Avatar      string `json:"avatar" binding:"omitempty,max=500"`
	Description string `json:"description" binding:"omitempty"`
}

type UpdatePetRequest struct {
	Name        string `json:"name" binding:"omitempty,min=1,max=50"`
	Type        string `json:"type" binding:"omitempty,max=50"`
	Breed       string `json:"breed" binding:"omitempty,max=50"`
	Age         int    `json:"age" binding:"omitempty,min=0,max=30"`
	Gender      int    `json:"gender" binding:"omitempty,min=0,max=2"`
	Avatar      string `json:"avatar" binding:"omitempty,max=500"`
	Description string `json:"description" binding:"omitempty"`
}

type PetListRequest struct {
	Page     int    `form:"page" binding:"omitempty,min=1"`
	PageSize int    `form:"page_size" binding:"omitempty,min=1,max=100"`
	Type     string `form:"type" binding:"omitempty,max=50"`
}
