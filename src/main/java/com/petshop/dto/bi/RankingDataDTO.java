package com.petshop.dto.bi;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class RankingDataDTO {
    private String rankingType;
    private List<RankingItem> items;
    
    @Data
    public static class RankingItem {
        private Integer id;
        private String name;
        private Object value;
        private Integer rank;
        private BigDecimal amount;
        private Integer count;
        private String merchantName;
        private Double rating;
    }
}
