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
 * 刷单检测 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "刷单检测信息")
public class BrushOrderDetectionDTO {

    @Schema(description = "检测记录 ID")
    private Long id;

    @Schema(description = "订单 ID")
    private String orderId;

    @Schema(description = "用户 ID")
    private Integer userId;

    @Schema(description = "设备 ID")
    private String deviceId;

    @Schema(description = "IP 地址")
    private String ipAddress;

    @Schema(description = "检测类型：frequency/pattern/device/ip/behavior")
    private String detectionType;

    @Schema(description = "置信度（0-100）")
    private BigDecimal confidenceScore;

    @Schema(description = "关联订单列表（JSON）")
    private String relatedOrders;

    @Schema(description = "模式描述")
    private String patternDescription;

    @Schema(description = "状态：pending/confirmed/false_positive/ignored")
    private String status;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
