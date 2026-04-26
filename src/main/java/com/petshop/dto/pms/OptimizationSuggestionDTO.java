package com.petshop.dto.pms;

import lombok.Data;

import java.util.List;

@Data
public class OptimizationSuggestionDTO {
    private List<SuggestionItemDTO> suggestions;
    
    @Data
    public static class SuggestionItemDTO {
        private String category;
        private String title;
        private String description;
        private String priority;
        private String expectedImpact;
    }
}
