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
 * 店铺违规表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("shop_violation")
public class ShopViolation implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 违规 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 店铺 ID
     */
    @TableField("shop_id")
    private Long shopId;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 违规类型：1-虚假宣传，2-售假，3-价格欺诈，4-服务违规，5-其他
     */
    @TableField("violation_type")
    private Integer violationType;

    /**
     * 违规标题
     */
    @TableField("violation_title")
    private String violationTitle;

    /**
     * 违规描述
     */
    @TableField("violation_description")
    private String violationDescription;

    /**
     * 违规证据图片 URL（多张用逗号分隔）
     */
    @TableField("violation_evidence")
    private String violationEvidence;

    /**
     * 处罚类型：1-警告，2-罚款，3-下架商品，4-停业整顿，5-关店
     */
    @TableField("penalty_type")
    private Integer penaltyType;

    /**
     * 处罚金额
     */
    @TableField("penalty_amount")
    private BigDecimal penaltyAmount;

    /**
     * 处罚原因
     */
    @TableField("penalty_reason")
    private String penaltyReason;

    /**
     * 处罚状态：0-待处理，1-处理中，2-已处理，3-申诉中
     */
    @TableField("penalty_status")
    private Integer penaltyStatus;

    /**
     * 处罚人 ID
     */
    @TableField("penalty_by")
    private Long penaltyBy;

    /**
     * 处罚时间
     */
    @TableField("penalty_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime penaltyTime;

    /**
     * 申诉状态：0-无申诉，1-申诉中，2-申诉成功，3-申诉失败
     */
    @TableField("appeal_status")
    private Integer appealStatus;

    /**
     * 申诉内容
     */
    @TableField("appeal_content")
    private String appealContent;

    /**
     * 申诉时间
     */
    @TableField("appeal_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime appealTime;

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
    
    public Long getShopId() {
        return shopId;
    }
    
    public Integer getPenaltyStatus() {
        return penaltyStatus;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    public void setPenaltyStatus(Integer penaltyStatus) {
        this.penaltyStatus = penaltyStatus;
    }
    
    public void setPenaltyReason(String penaltyReason) {
        this.penaltyReason = penaltyReason;
    }
    
    public Long getPenaltyBy() {
        return penaltyBy;
    }
    
    public void setPenaltyTime(LocalDateTime penaltyTime) {
        this.penaltyTime = penaltyTime;
    }
    
    public void setAppealContent(String appealContent) {
        this.appealContent = appealContent;
    }
    
    public void setPenaltyBy(Long penaltyBy) {
        this.penaltyBy = penaltyBy;
    }
    
    public void setAppealTime(LocalDateTime appealTime) {
        this.appealTime = appealTime;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
