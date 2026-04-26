package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 内容举报记录实体
 * 用于记录用户举报的内容
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_content_report")
@Schema(description = "内容举报记录")
public class RiskContentReport implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 内容类型
     */
    @TableField("content_type")
    @Schema(description = "内容类型：review/comment/product/service/user/merchant")
    private String contentType;

    /**
     * 内容 ID
     */
    @TableField("content_id")
    @Schema(description = "内容 ID")
    private Integer contentId;

    /**
     * 举报人 ID
     */
    @TableField("reporter_id")
    @Schema(description = "举报人 ID")
    private Integer reporterId;

    /**
     * 举报原因
     */
    @TableField("report_reason")
    @Schema(description = "举报原因")
    private String reportReason;

    /**
     * 举报类型
     */
    @TableField("report_type")
    @Schema(description = "举报类型：illegal/fraud/pornography/violence/spam/harassment/infringement/other")
    private String reportType;

    /**
     * 证据（JSON）
     */
    @TableField("evidence")
    @Schema(description = "证据（JSON）")
    private String evidence;

    /**
     * 处理状态
     */
    @TableField("status")
    @Schema(description = "处理状态：pending/processing/validated/invalid/ignored")
    private String status;

    /**
     * 处理人 ID
     */
    @TableField("handler_id")
    @Schema(description = "处理人 ID")
    private Integer handlerId;

    /**
     * 处理结果
     */
    @TableField("handle_result")
    @Schema(description = "处理结果")
    private String handleResult;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
