package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 商品质量表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("product_quality")
public class ProductQuality implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 质量 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 商品 ID
     */
    @TableField("product_id")
    private Long productId;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 质量等级：1-合格，2-优质，3-精品
     */
    @TableField("quality_level")
    private Integer qualityLevel;

    /**
     * 质检报告 URL
     */
    @TableField("inspection_report")
    private String inspectionReport;

    /**
     * 质检机构
     */
    @TableField("inspection_agency")
    private String inspectionAgency;

    /**
     * 质检时间
     */
    @TableField("inspection_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime inspectionTime;

    /**
     * 保质期（天）
     */
    @TableField("shelf_life")
    private Integer shelfLife;

    /**
     * 生产日期
     */
    @TableField("production_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime productionDate;

    /**
     * 过期日期
     */
    @TableField("expiry_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime expiryDate;

    /**
     * 质量状态：0-待检，1-合格，2-不合格，3-过期
     */
    @TableField("quality_status")
    private Integer qualityStatus;

    /**
     * 不合格原因
     */
    @TableField("reject_reason")
    private String rejectReason;

    /**
     * 抽检记录
     */
    @TableField("spot_check_record")
    private String spotCheckRecord;

    /**
     * 状态：0-待检，1-已检
     */
    @TableField("status")
    private Integer status;

    /**
     * 检验结果：1-合格，2-不合格
     */
    @TableField("result")
    private Integer result;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 检验员 ID
     */
    @TableField("inspector_id")
    private Long inspectorId;

    /**
     * 检验时间
     */
    @TableField("inspect_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime inspectTime;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
