package pagination

type PageRequest struct {
	PageNum  int `form:"pageNum"`
	PageSize int `form:"pageSize"`
}

func (p *PageRequest) Normalize() {
	if p.PageNum <= 0 {
		p.PageNum = 1
	}
	if p.PageSize <= 0 {
		p.PageSize = 20
	}
	if p.PageSize > 200 {
		p.PageSize = 200
	}
}

type PageResult struct {
	List     any `json:"list"`
	Total    int `json:"total"`
	PageNum  int `json:"pageNum"`
	PageSize int `json:"pageSize"`
	Pages    int `json:"pages"`
}

func Pages(total, size int) int {
	if size <= 0 {
		return 0
	}
	p := total / size
	if total%size != 0 {
		p++
	}
	return p
}
