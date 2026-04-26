package com.petshop.entity.bi;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * BI 报表模板表实体类
 * 用于存储报表模板
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("bi_report_template")
public class BiReportTemplate implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 模板编码
     */
    @TableField("template_code")
    private String templateCode;

    /**
     * 模板名称
     */
    @TableField("template_name")
    private String templateName;

    /**
     * 模板类型：dashboard/list/chart/pivot
     */
    @TableField("template_type")
    private String templateType;

    /**
     * 业务域：user/merchant/order/service/product/revenue
     */
    @TableField("business_domain")
    private String businessDomain;

    /**
     * 模板配置（布局、组件配置）
     */
    @TableField("template_config")
    private String templateConfig;

    /**
     * 默认指标列表
     */
    @TableField("default_metrics")
    private String defaultMetrics;

    /**
     * 默认维度列表
     */
    @TableField("default_dimensions")
    private String defaultDimensions;

    /**
     * 默认筛选条件
     */
    @TableField("default_filters")
    private String defaultFilters;

    /**
     * 预览图 URL
     */
    @TableField("preview_image")
    private String previewImage;

    /**
     * 分类：overview/analysis/monitor/custom
     */
    @TableField("category")
    private String category;

    /**
     * 模板版本
     */
    @TableField("version")
    private String version;

    /**
     * 是否内置模板：0-否，1-是
     */
    @TableField("is_builtin")
    private Boolean isBuiltin;

    /**
     * 是否启用：0-否，1-是
     */
    @TableField("is_active")
    private Boolean isActive;

    /**
     * 使用次数
     */
    @TableField("usage_count")
    private Long usageCount;

    /**
     * 模板描述
     */
    @TableField("description")
    private String description;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
