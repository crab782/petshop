package com.petshop.entity.bi;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 商家权重实体
 */
@Data
@EqualsAndHashCode(callSuper = false)
@TableName("bi_merchant_weight")
@Schema(description = "商家权重")
public class BiMerchantWeight implements Serializable {
    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "商家名称")
    private String merchantName;

    @Schema(description = "基础权重 (0-100)")
    private BigDecimal baseWeight;

    @Schema(description = "动态权重 (-50 到 50)")
    private BigDecimal dynamicWeight;

    @Schema(description = "综合权重")
    private BigDecimal totalWeight;

    @Schema(description = "权重等级 (S/A/B/C/D)")
    private String weightLevel;

    @Schema(description = "服务质量分 (0-100)")
    private BigDecimal serviceScore;

    @Schema(description = "用户满意度 (0-100)")
    private BigDecimal satisfactionScore;

    @Schema(description = "履约率 (0-100)")
    private BigDecimal fulfillmentRate;

    @Schema(description = "投诉率 (0-100)")
    private BigDecimal complaintRate;

    @Schema(description = "违规次数")
    private Integer violationCount;

    @Schema(description = "是否被降权")
    private Boolean isDemoted;

    @Schema(description = "降权原因")
    private String demoteReason;

    @Schema(description = "降权时间")
    private LocalDateTime demoteTime;

    @Schema(description = "预计恢复时间")
    private LocalDateTime expectedRecoverTime;

    @Schema(description = "是否被限制")
    private Boolean isRestricted;

    @Schema(description = "限制原因")
    private String restrictReason;

    @Schema(description = "备注")
    private String remark;

    @TableField(fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updateTime;

    @Schema(description = "更新人 ID")
    private Long updaterId;

    @Version
    @Schema(description = "版本号")
    private Integer version;
}
