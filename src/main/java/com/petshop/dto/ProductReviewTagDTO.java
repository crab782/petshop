package com.petshop.dto;

import lombok.Data;

@Data
public class ProductReviewTagDTO {
    private Integer id;
    private String tagName;
    private String tagType;
    private Integer usageCount;
}
