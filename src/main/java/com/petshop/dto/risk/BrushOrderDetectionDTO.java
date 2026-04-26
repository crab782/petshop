package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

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

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "订单 ID 列表，逗号分隔")
    private String orderIds;

    @Schema(description = "刷单类型：sameIP-同 IP 下单，frequent-频繁下单，abnormalTime-异常时间下单，virtualGoods-虚拟商品")
    private String brushType;

    @Schema(description = "可疑分数（0-100）")
    private Integer suspiciousScore;

    @Schema(description = "证据描述")
    private String evidence;

    @Schema(description = "检测状态：pending-待审核，confirmed-已确认，falsePositive-误报，ignored-已忽略")
    private String detectStatus;

    @Schema(description = "审核人 ID")
    private Long auditorId;

    @Schema(description = "审核时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime auditTime;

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
    public static class Evidence {
        @Schema(description = "证据类型")
        private String type;

        @Schema(description = "证据描述")
        private String description;

        @Schema(description = "证据值")
        private String value;

        @Schema(description = "权重")
        private Double weight;
    }
}
