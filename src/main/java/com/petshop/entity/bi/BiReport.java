package com.petshop.entity.bi;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * BI 报表表实体类
 * 用于存储报表定义
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("bi_report")
public class BiReport implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 报表编码
     */
    @TableField("report_code")
    private String reportCode;

    /**
     * 报表名称
     */
    @TableField("report_name")
    private String reportName;

    /**
     * 报表类型：dashboard/list/chart/pivot/custom
     */
    @TableField("report_type")
    private String reportType;

    /**
     * 业务域：user/merchant/order/service/product/revenue
     */
    @TableField("business_domain")
    private String businessDomain;

    /**
     * 报表模板 ID
     */
    @TableField("template_id")
    private Long templateId;

    /**
     * 报表配置（包含布局、样式、交互等）
     */
    @TableField("report_config")
    private String reportConfig;

    /**
     * 数据源配置
     */
    @TableField("data_source_config")
    private String dataSourceConfig;

    /**
     * 包含的指标编码列表
     */
    @TableField("metric_codes")
    private String metricCodes;

    /**
     * 包含的维度编码列表
     */
    @TableField("dimension_codes")
    private String dimensionCodes;

    /**
     * 筛选条件配置
     */
    @TableField("filter_config")
    private String filterConfig;

    /**
     * 图表配置（图表类型、颜色、坐标轴等）
     */
    @TableField("chart_config")
    private String chartConfig;

    /**
     * 刷新间隔（秒），0-不自动刷新
     */
    @TableField("refresh_interval")
    private Integer refreshInterval;

    /**
     * 是否公开：0-否，1-是
     */
    @TableField("is_public")
    private Boolean isPublic;

    /**
     * 是否默认报表：0-否，1-是
     */
    @TableField("is_default")
    private Boolean isDefault;

    /**
     * 所有者类型：platform/merchant/user
     */
    @TableField("owner_type")
    private String ownerType;

    /**
     * 所有者 ID
     */
    @TableField("owner_id")
    private Long ownerId;

    /**
     * 可查看的角色列表
     */
    @TableField("view_roles")
    private String viewRoles;

    /**
     * 可编辑的角色列表
     */
    @TableField("edit_roles")
    private String editRoles;

    /**
     * 状态：draft/published/archived
     */
    @TableField("status")
    private String status;

    /**
     * 浏览次数
     */
    @TableField("view_count")
    private Long viewCount;

    /**
     * 报表描述
     */
    @TableField("description")
    private String description;

    /**
     * 创建人 ID
     */
    @TableField("created_by")
    private Long createdBy;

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
