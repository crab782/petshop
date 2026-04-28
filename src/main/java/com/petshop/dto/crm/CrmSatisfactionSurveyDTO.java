package com.petshop.dto.crm;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "满意度调查DTO")
public class CrmSatisfactionSurveyDTO {

    @Schema(description = "调查ID")
    private Long id;

    @Schema(description = "用户ID")
    private Long userId;

    @Schema(description = "订单ID")
    private Long orderId;

    @Schema(description = "商家ID")
    private Long merchantId;

    @Schema(description = "服务评分（1-5）")
    private Integer serviceRating;

    @Schema(description = "产品评分（1-5）")
    private Integer productRating;

    @Schema(description = "物流评分（1-5）")
    private Integer deliveryRating;

    @Schema(description = "整体满意度（1-5）")
    private Integer overallRating;

    @Schema(description = "评价内容")
    private String content;

    @Schema(description = "评价标签")
    private String tags;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
