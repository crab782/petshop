package request

type SaveSearchHistoryRequest struct {
	Keyword string `json:"keyword" binding:"required,min=1,max=100"`
}

type SearchHistoryListRequest struct {
	Page     int `form:"page" binding:"omitempty,min=1"`
	PageSize int `form:"page_size" binding:"omitempty,min=1,max=100"`
}
