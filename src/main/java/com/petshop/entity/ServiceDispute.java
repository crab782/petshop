package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 服务纠纷表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("platform_service_dispute")
public class ServiceDispute implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 纠纷编号
     */
    @TableField("dispute_no")
    private String disputeNo;

    /**
     * 预约 ID
     */
    @TableField("appointment_id")
    private Long appointmentId;

    /**
     * 商品订单 ID
     */
    @TableField("product_order_id")
    private Long productOrderId;

    /**
     * 用户 ID
     */
    @TableField("user_id")
    private Long userId;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 纠纷类型：quality/service/price/refund/other
     */
    @TableField("dispute_type")
    private String disputeType;

    /**
     * 纠纷等级：minor/normal/serious
     */
    @TableField("dispute_level")
    private String disputeLevel;

    /**
     * 纠纷标题
     */
    @TableField("title")
    private String title;

    /**
     * 纠纷描述
     */
    @TableField("description")
    private String description;

    /**
     * 证据图片（JSON 数组）
     */
    @TableField("evidence_images")
    private String evidenceImages;

    /**
     * 证据文件（JSON 数组）
     */
    @TableField("evidence_files")
    private String evidenceFiles;

    /**
     * 索赔金额
     */
    @TableField("claim_amount")
    private BigDecimal claimAmount;

    /**
     * 诉求类型：refund/compensation/apology/repeat_service
     */
    @TableField("claim_type")
    private String claimType;

    /**
     * 状态：pending/mediation/arbitration/resolved/closed
     */
    @TableField("status")
    private String status;

    /**
     * 处理人 ID
     */
    @TableField("handler_id")
    private Long handlerId;

    /**
     * 处理人姓名
     */
    @TableField("handler_name")
    private String handlerName;

    /**
     * 处理结果
     */
    @TableField("handle_result")
    private String handleResult;

    /**
     * 处理时间
     */
    @TableField("handle_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime handleTime;

    /**
     * 用户满意度（1-5）
     */
    @TableField("user_satisfaction")
    private Integer userSatisfaction;

    /**
     * 商家回应
     */
    @TableField("merchant_response")
    private String merchantResponse;

    /**
     * 商家回应时间
     */
    @TableField("merchant_response_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime merchantResponseTime;

    /**
     * 平台意见
     */
    @TableField("platform_opinion")
    private String platformOpinion;

    /**
     * 平台意见时间
     */
    @TableField("platform_opinion_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime platformOpinionTime;

    /**
     * 调解记录
     */
    @TableField("mediation_record")
    private String mediationRecord;

    /**
     * 仲裁记录
     */
    @TableField("arbitration_record")
    private String arbitrationRecord;

    /**
     * 退款金额
     */
    @TableField("refund_amount")
    private BigDecimal refundAmount;

    /**
     * 赔偿金额
     */
    @TableField("compensation_amount")
    private BigDecimal compensationAmount;

    /**
     * 关闭原因
     */
    @TableField("close_reason")
    private String closeReason;

    /**
     * 关闭时间
     */
    @TableField("close_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime closeTime;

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
