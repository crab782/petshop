package com.petshop.merchant.lifecycle.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 分层权益 DTO
 * 
 * 用于分层权益信息的传输和展示
 * 
 * @author PetShop
 * @since 2026-05-07
 */
@Data
@Schema(description = "分层权益信息")
public class TierBenefitsDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @Schema(description = "主键 ID")
    private Long id;

    @Schema(description = "分层等级")
    private String tierLevel;

    @Schema(description = "分层等级名称")
    private String tierLevelName;

    @Schema(description = "权益名称")
    private String benefitName;

    @Schema(description = "权益类型")
    private String benefitType;

    @Schema(description = "权益类型名称")
    private String benefitTypeName;

    @Schema(description = "权益描述")
    private String benefitDescription;

    @Schema(description = "权益值")
    private String benefitValue;

    @Schema(description = "是否启用")
    private Boolean isActive;

    @Schema(description = "排序顺序")
    private Integer sortOrder;

    @Schema(description = "创建时间")
    private LocalDateTime createdTime;

    @Schema(description = "更新时间")
    private LocalDateTime updatedTime;
}
