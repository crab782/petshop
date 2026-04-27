package com.petshop.dto;

import lombok.Data;

@Data
public class ProductReviewReplyRequest {
    private Integer reviewId;
    private String replyContent;
}
