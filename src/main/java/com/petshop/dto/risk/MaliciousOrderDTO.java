package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 恶意订单 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "恶意订单信息")
public class MaliciousOrderDTO {

    @Schema(description = "记录 ID")
    private Long id;

    @Schema(description = "订单 ID")
    private Long orderId;

    @Schema(description = "订单类型：appointment-预约订单，product-商品订单")
    private String orderType;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "恶意类型：fraud-欺诈，chargeback-恶意退款，threat-威胁勒索，abuse-滥用优惠")
    private String maliciousType;

    @Schema(description = "订单金额")
    private BigDecimal orderAmount;

    @Schema(description = "损失金额")
    private BigDecimal lossAmount;

    @Schema(description = "证据描述")
    private String evidence;

    @Schema(description = "处理状态：pending-待处理，investigating-调查中，confirmed-已确认，rejected-已拒绝")
    private String processStatus;

    @Schema(description = "处理结果：none-无处理，warn-警告，ban-封禁，compensate-赔偿")
    private String processResult;

    @Schema(description = "处理人 ID")
    private Long processorId;

    @Schema(description = "处理时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime processTime;

    @Schema(description = "处理说明")
    private String processNote;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    @Schema(description = "更新时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updateTime;

    /**
     * 证据信息嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class EvidenceInfo {
        @Schema(description = "证据类型：chat-聊天记录，order-订单记录，payment-支付记录，other-其他")
        private String evidenceType;

        @Schema(description = "证据描述")
        private String description;

        @Schema(description = "证据 URL 或内容")
        private String content;

        @Schema(description = "上传时间")
        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime uploadTime;
    }
}
