package service

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"petshop-go/internal/api/dto/response"
	"petshop-go/internal/cache"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"

	"gorm.io/gorm"
)

type SearchService struct {
	db           *gorm.DB
	serviceRepo  *repository.ServiceRepository
	productRepo   *repository.ProductRepository
	merchantRepo  *repository.MerchantRepository
	redisClient   *cache.RedisClient
}

func NewSearchService(
	db *gorm.DB,
	serviceRepo *repository.ServiceRepository,
	productRepo *repository.ProductRepository,
	merchantRepo *repository.MerchantRepository,
	redisClient *cache.RedisClient,
) *SearchService {
	return &SearchService{
		db:          db,
		serviceRepo: serviceRepo,
		productRepo: productRepo,
		merchantRepo: merchantRepo,
		redisClient: redisClient,
	}
}

func (s *SearchService) GetSearchSuggestions(ctx context.Context, keyword string) (*response.SearchSuggestionResponse, error) {
	suggestions := []string{}

	services, _ := s.serviceRepo.List(&repository.Pagination{Page: 1, PageSize: 10})
	for _, svc := range services {
		if containsIgnoreCase(svc.Name, keyword) {
			suggestions = append(suggestions, svc.Name)
		}
	}

	products, _ := s.productRepo.List(&repository.Pagination{Page: 1, PageSize: 10})
	for _, prod := range products {
		if containsIgnoreCase(prod.Name, keyword) {
			suggestions = append(suggestions, prod.Name)
		}
	}

	merchants, _ := s.merchantRepo.List(&repository.Pagination{Page: 1, PageSize: 10})
	for _, m := range merchants {
		if containsIgnoreCase(m.Name, keyword) {
			suggestions = append(suggestions, m.Name)
		}
	}

	unique := removeDuplicates(suggestions)
	if len(unique) > 10 {
		unique = unique[:10]
	}

	return &response.SearchSuggestionResponse{
		Suggestions: unique,
	}, nil
}

func (s *SearchService) GetHotKeywords(ctx context.Context) (*response.HotKeywordsResponse, error) {
	cacheKey := cache.SearchKey("hot_keywords")
	cached, err := s.redisClient.Get(ctx, cacheKey)
	if err == nil && cached != "" {
		var cachedResp response.HotKeywordsResponse
		if json.Unmarshal([]byte(cached), &cachedResp) == nil {
			return &cachedResp, nil
		}
	}

	keywords := []response.KeywordInfo{
		{Keyword: "宠物美容", Count: 1520},
		{Keyword: "宠物医疗", Count: 1280},
		{Keyword: "宠物洗澡", Count: 980},
		{Keyword: "宠物疫苗", Count: 850},
		{Keyword: "宠物寄养", Count: 720},
		{Keyword: "宠物训练", Count: 650},
		{Keyword: "宠物食品", Count: 580},
		{Keyword: "宠物用品", Count: 520},
		{Keyword: "宠物摄影", Count: 450},
		{Keyword: "宠物SPA", Count: 380},
	}

	resp := &response.HotKeywordsResponse{Keywords: keywords}

	if data, err := json.Marshal(resp); err == nil {
		s.redisClient.Set(ctx, cacheKey, data, cache.CacheExpireLong)
	}

	return resp, nil
}

func (s *SearchService) SearchAll(ctx context.Context, keyword string) (*response.SearchResultResponse, error) {
	var services []model.Service
	var products []model.Product
	var merchants []model.Merchant

	s.db.Where("name LIKE ? OR description LIKE ?", "%"+keyword+"%", "%"+keyword+"%").Find(&services)
	s.db.Where("name LIKE ? OR description LIKE ?", "%"+keyword+"%", "%"+keyword+"%").Find(&products)
	s.db.Where("name LIKE ? OR description LIKE ?", "%"+keyword+"%", "%"+keyword+"%").Find(&merchants)

	serviceResponses := make([]response.ServiceResponse, len(services))
	for i, svc := range services {
		serviceResponses[i] = toServiceResponse(&svc)
	}

	productResponses := make([]response.ProductResponse, len(products))
	for i, prod := range products {
		productResponses[i] = toProductResponse(&prod)
	}

	merchantResponses := make([]response.MerchantResponse, len(merchants))
	for i, m := range merchants {
		merchantResponses[i] = toMerchantResponse(&m)
	}

	total := int64(len(services) + len(products) + len(merchants))

	return &response.SearchResultResponse{
		Services:  serviceResponses,
		Products:  productResponses,
		Merchants: merchantResponses,
		Total:     total,
	}, nil
}

func (s *SearchService) IncrementKeywordCount(ctx context.Context, keyword string) error {
	key := cache.SearchKey(fmt.Sprintf("keyword_count:%s", keyword))
	s.redisClient.Incr(ctx, key)
	s.redisClient.Expire(ctx, key, 24*time.Hour)
	return nil
}

func containsIgnoreCase(s, substr string) bool {
	return len(substr) == 0 || len(s) >= len(substr) &&
		(func() bool {
			lowerS := toLower(s)
			lowerSubstr := toLower(substr)
			for i := 0; i <= len(lowerS)-len(lowerSubstr); i++ {
				if lowerS[i:i+len(lowerSubstr)] == lowerSubstr {
					return true
				}
			}
			return false
		})()
}

func toLower(s string) string {
	result := make([]byte, len(s))
	for i := 0; i < len(s); i++ {
		c := s[i]
		if c >= 'A' && c <= 'Z' {
			c += 'a' - 'A'
		}
		result[i] = c
	}
	return string(result)
}

func removeDuplicates(ss []string) []string {
	seen := make(map[string]bool)
	result := []string{}
	for _, s := range ss {
		if !seen[s] {
			seen[s] = true
			result = append(result, s)
		}
	}
	return result
}
