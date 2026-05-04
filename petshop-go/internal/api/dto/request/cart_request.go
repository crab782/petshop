package request

type AddToCartRequest struct {
	ProductID uint `json:"product_id" binding:"required"`
	Quantity  int  `json:"quantity" binding:"required,min=1"`
}

type UpdateCartRequest struct {
	Items []CartItemRequest `json:"items" binding:"required,min=1,dive"`
}

type CartItemRequest struct {
	ProductID uint `json:"product_id" binding:"required"`
	Quantity  int  `json:"quantity" binding:"required,min=0"`
}

type BatchRemoveCartRequest struct {
	ProductIDs []uint `json:"product_ids" binding:"required,min=1,dive"`
}
