package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 数据异常 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "数据异常信息")
public class DataAnomalyDTO {

    @Schema(description = "异常记录 ID")
    private Long id;

    @Schema(description = "异常类型：access-访问异常，export-导出异常，modify-修改异常，delete-删除异常，batch-批量操作异常")
    private String anomalyType;

    @Schema(description = "异常级别：low-低级，medium-中级，high-高级，critical-紧急")
    private String anomalyLevel;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "用户名称")
    private String username;

    @Schema(description = "用户类型：user-用户，merchant-商家，admin-管理员")
    private String userType;

    @Schema(description = "涉及模块：user-用户，merchant-商家，order-订单，product-商品，finance-财务")
    private String involvedModule;

    @Schema(description = "异常行为描述")
    private String anomalyDescription;

    @Schema(description = "异常数据详情")
    private String anomalyData;

    @Schema(description = "触发规则 ID")
    private Long ruleId;

    @Schema(description = "触发规则名称")
    private String ruleName;

    @Schema(description = "风险评分（0-100）")
    private Integer riskScore;

    @Schema(description = "处理状态：pending-待处理，investigating-调查中，processed-已处理，falseAlarm-误报")
    private String processStatus;

    @Schema(description = "处理人 ID")
    private Long processorId;

    @Schema(description = "处理时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime processTime;

    @Schema(description = "处理说明")
    private String processNote;

    @Schema(description = "是否已通知")
    private Boolean notified;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    @Schema(description = "更新时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updateTime;

    /**
     * 异常详情嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AnomalyDetail {
        @Schema(description = "异常发生时间")
        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime occurTime;

        @Schema(description = "异常 IP 地址")
        private String anomalyIp;

        @Schema(description = "异常地点")
        private String anomalyLocation;

        @Schema(description = "异常设备信息")
        private String deviceInfo;

        @Schema(description = "建议处理措施")
        private String suggestedAction;
    }
}
