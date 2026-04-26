package com.petshop.entity.bi;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * BI 数据仓库表实体类
 * 用于存储聚合数据
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("bi_data_warehouse")
public class BiDataWarehouse implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 数据仓库编码
     */
    @TableField("warehouse_code")
    private String warehouseCode;

    /**
     * 数据仓库名称
     */
    @TableField("warehouse_name")
    private String warehouseName;

    /**
     * 数据类型：daily/monthly/yearly/custom
     */
    @TableField("data_type")
    private String dataType;

    /**
     * 业务域：user/merchant/order/service/product/revenue
     */
    @TableField("business_domain")
    private String businessDomain;

    /**
     * 指标日期
     */
    @TableField("metric_date")
    private LocalDate metricDate;

    /**
     * 统计周期：day/week/month/quarter/year
     */
    @TableField("metric_period")
    private String metricPeriod;

    /**
     * 维度 JSON 数据
     */
    @TableField("dimension_values")
    private String dimensionValues;

    /**
     * 指标值 JSON 数据
     */
    @TableField("metric_values")
    private String metricValues;

    /**
     * 数据来源表
     */
    @TableField("data_source")
    private String dataSource;

    /**
     * 数据版本号
     */
    @TableField("version")
    private Integer version;

    /**
     * 是否最新版本：0-否，1-是
     */
    @TableField("is_latest")
    private Boolean isLatest;

    /**
     * 采集时间
     */
    @TableField("collection_time")
    private LocalDateTime collectionTime;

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
