package com.petshop.merchant.lifecycle.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 信用评分日志 DTO
 * 
 * 用于信用评分变更日志信息的传输和展示。
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Schema(description = "信用评分日志信息")
public class CreditScoreLogDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @Schema(description = "主键 ID")
    private Long id;

    @Schema(description = "商户 ID")
    private Long merchantId;

    @Schema(description = "商户名称")
    private String merchantName;

    @Schema(description = "变更前分数")
    private Integer previousScore;

    @Schema(description = "变更后分数")
    private Integer newScore;

    @Schema(description = "变更前等级")
    private String previousLevel;

    @Schema(description = "变更后等级")
    private String newLevel;

    @Schema(description = "变更前等级名称")
    private String previousLevelName;

    @Schema(description = "变更后等级名称")
    private String newLevelName;

    @Schema(description = "事件类型")
    private String eventType;

    @Schema(description = "事件描述")
    private String eventDescription;

    @Schema(description = "分数变化值（正数增加，负数减少）")
    private Integer scoreChange;

    @Schema(description = "创建时间")
    private LocalDateTime createdTime;
}
