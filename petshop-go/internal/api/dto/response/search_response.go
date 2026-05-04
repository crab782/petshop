package response

type SearchSuggestionResponse struct {
	Suggestions []string `json:"suggestions"`
}

type HotKeywordsResponse struct {
	Keywords []KeywordInfo `json:"keywords"`
}

type KeywordInfo struct {
	Keyword string `json:"keyword"`
	Count   int64  `json:"count"`
}

type SearchResultResponse struct {
	Services  []ServiceResponse  `json:"services"`
	Products  []ProductResponse  `json:"products"`
	Merchants []MerchantResponse `json:"merchants"`
	Total     int64              `json:"total"`
}
