package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class ProductReviewDTO {
    private Integer id;
    private Integer userId;
    private String userName;
    private String userAvatar;
    private Integer merchantId;
    private Integer productId;
    private String productName;
    private String productImage;
    private Integer orderId;
    private String orderNo;
    private Integer rating;
    private String content;
    private List<String> images;
    private String videoUrl;
    private Boolean isAnonymous;
    private String status;
    private String replyContent;
    private LocalDateTime replyTime;
    private String replyStatus;
    private String explanationContent;
    private LocalDateTime explanationTime;
    private Integer helpfulCount;
    private Integer notHelpfulCount;
    private String auditStatus;
    private LocalDateTime auditTime;
    private String auditRejectReason;
    private Boolean isFlagged;
    private String flagReason;
    private LocalDateTime createdAt;
    private List<ProductReviewTagDTO> tags;
}
