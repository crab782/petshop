package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 纠纷处理记录表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("platform_dispute_process")
public class DisputeProcess implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 纠纷 ID
     */
    @TableField("dispute_id")
    private Long disputeId;

    /**
     * 处理类型：user_response/merchant_response/platform_intervention/mediation/arbitration
     */
    @TableField("process_type")
    private String processType;

    /**
     * 处理内容
     */
    @TableField("content")
    private String content;

    /**
     * 附件（JSON 数组）
     */
    @TableField("attachments")
    private String attachments;

    /**
     * 操作人 ID
     */
    @TableField("operator_id")
    private Long operatorId;

    /**
     * 操作人类型：user/merchant/platform
     */
    @TableField("operator_type")
    private String operatorType;

    /**
     * 操作人姓名
     */
    @TableField("operator_name")
    private String operatorName;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;
}
