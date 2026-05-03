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
 * 财务报表表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("financial_statement")
public class FinancialStatement implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 报表 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 报表名称
     */
    @TableField("statement_name")
    private String statementName;

    /**
     * 报表类型：1-日报，2-周报，3-月报，4-季报，5-年报
     */
    @TableField("statement_type")
    private Integer statementType;

    /**
     * 统计周期：1-日，2-周，3-月，4-季，5-年
     */
    @TableField("period_type")
    private Integer periodType;

    /**
     * 统计日期
     */
    @TableField("statement_date")
    private LocalDate statementDate;

    /**
     * 开始日期
     */
    @TableField("start_date")
    private LocalDate startDate;

    /**
     * 结束日期
     */
    @TableField("end_date")
    private LocalDate endDate;

    /**
     * 报表状态：0-草稿，1-已生成，2-已审核，3-已发布
     */
    @TableField("statement_status")
    private Integer statementStatus;

    /**
     * 状态：0-草稿，1-待审核，2-审核通过，3-审核驳回，4-已发布
     */
    @TableField("status")
    private Integer status;

    /**
     * 审核意见
     */
    @TableField("audit_opinion")
    private String auditOpinion;

    /**
     * 发布时间
     */
    @TableField("publish_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime publishTime;

    /**
     * 生成人 ID
     */
    @TableField("generated_by")
    private Long generatedBy;

    /**
     * 生成时间
     */
    @TableField("generated_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime generatedTime;

    /**
     * 审核人 ID
     */
    @TableField("auditor_id")
    private Long auditorId;

    /**
     * 审核时间
     */
    @TableField("audit_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime auditTime;

    /**
     * 报表文件 URL
     */
    @TableField("statement_file")
    private String statementFile;

    /**
     * 导出文件路径
     */
    @TableField("export_path")
    private String exportPath;

    /**
     * 导出时间
     */
    @TableField("export_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime exportTime;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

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
