package service

import (
	"time"

	"petshop-go/internal/api/dto/response"
	"petshop-go/internal/repository"
	appError "petshop-go/pkg/errors"
)

type MerchantReviewService struct {
	reviewRepo *repository.ReviewRepository
}

func NewMerchantReviewService(reviewRepo *repository.ReviewRepository) *MerchantReviewService {
	return &MerchantReviewService{reviewRepo: reviewRepo}
}

func (s *MerchantReviewService) GetReviews(merchantID uint, page, pageSize, rating int) ([]response.ReviewResponse, int64, error) {
	pagination := &repository.Pagination{Page: page, PageSize: pageSize}
	reviews, total, err := s.reviewRepo.ListByMerchantID(merchantID, pagination)
	if err != nil {
		return nil, 0, err
	}

	var filtered []response.ReviewResponse
	for _, r := range reviews {
		if rating == 0 || r.Rating == rating {
			filtered = append(filtered, *response.ToReviewResponse(&r))
		}
	}

	return filtered, total, nil
}

func (s *MerchantReviewService) GetReviewStatistics(merchantID uint) (*response.ReviewStatsResponse, error) {
	reviews, _, err := s.reviewRepo.ListByMerchantID(merchantID, &repository.Pagination{Page: 1, PageSize: 1000})
	if err != nil {
		return nil, err
	}

	stats := &response.ReviewStatsResponse{}
	now := time.Now()
	monthStart := time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, now.Location())
	totalRating := 0

	for _, r := range reviews {
		stats.TotalReviews++
		totalRating += r.Rating

		switch r.Rating {
		case 5:
			stats.FiveStarCount++
		case 4:
			stats.FourStarCount++
		case 3:
			stats.ThreeStarCount++
		case 2:
			stats.TwoStarCount++
		case 1:
			stats.OneStarCount++
		}

		if r.CreatedAt.After(monthStart) || r.CreatedAt.Equal(monthStart) {
			stats.ThisMonthCount++
		}
	}

	if stats.TotalReviews > 0 {
		stats.AverageRating = float64(totalRating) / float64(stats.TotalReviews)
	}

	return stats, nil
}

func (s *MerchantReviewService) GetReviewByID(merchantID, reviewID uint) (*response.ReviewResponse, error) {
	review, err := s.reviewRepo.GetByID(reviewID)
	if err != nil {
		return nil, appError.ErrNotFound
	}
	if review.MerchantID != merchantID {
		return nil, appError.ErrForbidden
	}
	return response.ToReviewResponse(review), nil
}

func (s *MerchantReviewService) ReplyToReview(merchantID, reviewID uint, reply string) error {
	review, err := s.reviewRepo.GetByID(reviewID)
	if err != nil {
		return appError.ErrNotFound
	}
	if review.MerchantID != merchantID {
		return appError.ErrForbidden
	}

	review.Reply = reply
	return s.reviewRepo.Update(review)
}

func (s *MerchantReviewService) DeleteReview(merchantID, reviewID uint) error {
	review, err := s.reviewRepo.GetByID(reviewID)
	if err != nil {
		return appError.ErrNotFound
	}
	if review.MerchantID != merchantID {
		return appError.ErrForbidden
	}
	return s.reviewRepo.Delete(reviewID)
}

func (s *MerchantReviewService) GetRecentReviews(merchantID uint, limit int) ([]response.ReviewResponse, error) {
	reviews, _, err := s.reviewRepo.ListByMerchantID(merchantID, &repository.Pagination{Page: 1, PageSize: limit})
	if err != nil {
		return nil, err
	}

	responses := make([]response.ReviewResponse, len(reviews))
	for i, r := range reviews {
		responses[i] = *response.ToReviewResponse(&r)
	}
	return responses, nil
}
