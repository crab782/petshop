package com.petshop.dto.pms;

import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
public class SatisfactionAnalysisDTO {
    private Double averageRating;
    private Integer totalReviews;
    private Map<Integer, Integer> ratingDistribution;
    private List<TagCountDTO> tagDistribution;
    private List<ServiceRatingDTO> serviceRatings;
    private List<TechnicianRatingDTO> technicianRatings;
    
    @Data
    public static class TagCountDTO {
        private String tagName;
        private Integer count;
    }
    
    @Data
    public static class ServiceRatingDTO {
        private Integer serviceId;
        private String serviceName;
        private Double averageRating;
        private Integer reviewCount;
    }
    
    @Data
    public static class TechnicianRatingDTO {
        private Integer technicianId;
        private String technicianName;
        private Double averageRating;
        private Integer reviewCount;
    }
}
