package request

type AddFavoriteMerchantRequest struct {
	MerchantID uint `json:"merchant_id" binding:"required"`
}

type AddFavoriteServiceRequest struct {
	ServiceID uint `json:"service_id" binding:"required"`
}

type AddFavoriteProductRequest struct {
	ProductID uint `json:"product_id" binding:"required"`
}

type FavoriteListRequest struct {
	Page       int    `form:"page" binding:"omitempty,min=1"`
	PageSize   int    `form:"page_size" binding:"omitempty,min=1,max=100"`
	MerchantID uint   `form:"merchant_id" binding:"omitempty"`
	ServiceID  uint   `form:"service_id" binding:"omitempty"`
	Type       int    `form:"type" binding:"omitempty,min=1,max=3"`
}
