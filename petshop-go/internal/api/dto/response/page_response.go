package response

type PageResponse struct {
	Code    int         `json:"code"`
	Message string      `json:"message"`
	Data    *PageData   `json:"data,omitempty"`
}

type PageData struct {
	Items    interface{} `json:"items"`
	Total    int64       `json:"total"`
	Page     int         `json:"page"`
	PageSize int         `json:"page_size"`
	TotalPages int       `json:"total_pages"`
}

type SimpleResponse struct {
	Code    int         `json:"code"`
	Message string      `json:"message"`
	Data    interface{} `json:"data,omitempty"`
}

func SuccessPage(c interface{}, total int64, page, pageSize int) *PageData {
	totalPages := int(total) / pageSize
	if int(total) % pageSize > 0 {
		totalPages++
	}
	return &PageData{
		Items:     c,
		Total:     total,
		Page:      page,
		PageSize:  pageSize,
		TotalPages: totalPages,
	}
}
