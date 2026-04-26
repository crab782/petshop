package com.petshop.entity.erp.warehouse;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 仓储设备实体
 * 用于记录仓库设备信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_warehouse_equipment")
public class WarehouseEquipment implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 设备 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 设备编号
     */
    @TableField("equipment_code")
    private String equipmentCode;

    /**
     * 设备名称
     */
    @TableField("equipment_name")
    private String equipmentName;

    /**
     * 设备类型：forklift-叉车/hand_truck-手推车/pallet_truck-托盘车/shelf-货架/conveyor-输送机/sorter-分拣机/scanner-扫描枪/computer-电脑/printer-打印机/monitor-监控设备/fire_equipment-消防设施
     */
    @TableField("equipment_type")
    private String equipmentType;

    /**
     * 设备分类
     */
    @TableField("equipment_category")
    private String equipmentCategory;

    /**
     * 设备状态：active-正常使用/maintenance-维修中/idle-闲置/scrapped-已报废/lost-丢失
     */
    @TableField("status")
    private String status;

    /**
     * 仓库 ID
     */
    @TableField("warehouse_id")
    private Integer warehouseId;

    /**
     * 仓库名称
     */
    @TableField("warehouse_name")
    private String warehouseName;

    /**
     * 库区 ID
     */
    @TableField("zone_id")
    private Integer zoneId;

    /**
     * 库区名称
     */
    @TableField("zone_name")
    private String zoneName;

    /**
     * 存放位置
     */
    @TableField("location")
    private String location;

    /**
     * 品牌
     */
    @TableField("brand")
    private String brand;

    /**
     * 型号
     */
    @TableField("model")
    private String model;

    /**
     * 规格
     */
    @TableField("specification")
    private String specification;

    /**
     * 生产厂家
     */
    @TableField("manufacturer")
    private String manufacturer;

    /**
     * 供应商
     */
    @TableField("supplier")
    private String supplier;

    /**
     * 购置日期
     */
    @TableField("purchase_date")
    private LocalDateTime purchaseDate;

    /**
     * 启用日期
     */
    @TableField("enable_date")
    private LocalDateTime enableDate;

    /**
     * 购置金额
     */
    @TableField("purchase_amount")
    private BigDecimal purchaseAmount;

    /**
     * 原值
     */
    @TableField("original_value")
    private BigDecimal originalValue;

    /**
     * 净值
     */
    @TableField("net_value")
    private BigDecimal netValue;

    /**
     * 残值
     */
    @TableField("residual_value")
    private BigDecimal residualValue;

    /**
     * 折旧年限（年）
     */
    @TableField("depreciation_years")
    private Integer depreciationYears;

    /**
     * 已折旧月数
     */
    @TableField("depreciated_months")
    private Integer depreciatedMonths;

    /**
     * 月折旧额
     */
    @TableField("monthly_depreciation")
    private BigDecimal monthlyDepreciation;

    /**
     * 累计折旧
     */
    @TableField("accumulated_depreciation")
    private BigDecimal accumulatedDepreciation;

    /**
     * 保修期限（月）
     */
    @TableField("warranty_period")
    private Integer warrantyPeriod;

    /**
     * 保修到期日期
     */
    @TableField("warranty_expiry_date")
    private LocalDateTime warrantyExpiryDate;

    /**
     * 下次保养日期
     */
    @TableField("next_maintenance_date")
    private LocalDateTime nextMaintenanceDate;

    /**
     * 上次保养日期
     */
    @TableField("last_maintenance_date")
    private LocalDateTime lastMaintenanceDate;

    /**
     * 保养周期（天）
     */
    @TableField("maintenance_cycle")
    private Integer maintenanceCycle;

    /**
     * 保养记录
     */
    @TableField("maintenance_records")
    private String maintenanceRecords;

    /**
     * 维修记录
     */
    @TableField("repair_records")
    private String repairRecords;

    /**
     * 故障记录
     */
    @TableField("failure_records")
    private String failureRecords;

    /**
     * 使用时长（小时）
     */
    @TableField("usage_hours")
    private BigDecimal usageHours;

    /**
     * 额定载重（千克）
     */
    @TableField("rated_load")
    private BigDecimal ratedLoad;

    /**
     * 最大载重（千克）
     */
    @TableField("max_load")
    private BigDecimal maxLoad;

    /**
     * 设备尺寸（长）
     */
    @TableField("length")
    private BigDecimal length;

    /**
     * 设备尺寸（宽）
     */
    @TableField("width")
    private BigDecimal width;

    /**
     * 设备尺寸（高）
     */
    @TableField("height")
    private BigDecimal height;

    /**
     * 设备重量（千克）
     */
    @TableField("weight")
    private BigDecimal weight;

    /**
     * 功率（千瓦）
     */
    @TableField("power")
    private BigDecimal power;

    /**
     * 电压（伏特）
     */
    @TableField("voltage")
    private String voltage;

    /**
     * 能源类型：electric-电动/manual-手动/hydraulic-液压/pneumatic-气动
     */
    @TableField("energy_type")
    private String energyType;

    /**
     * 操作要求
     */
    @TableField("operation_requirement")
    private String operationRequirement;

    /**
     * 安全注意事项
     */
    @TableField("safety_notes")
    private String safetyNotes;

    /**
     * 操作人员 ID
     */
    @TableField("operator_id")
    private Integer operatorId;

    /**
     * 操作人员姓名
     */
    @TableField("operator_name")
    private String operatorName;

    /**
     * 保管人 ID
     */
    @TableField("custodian_id")
    private Integer custodianId;

    /**
     * 保管人姓名
     */
    @TableField("custodian_name")
    private String custodianName;

    /**
     * 设备图片
     */
    @TableField("images")
    private String images;

    /**
     * 使用说明书
     */
    @TableField("manual")
    private String manual;

    /**
     * 合格证
     */
    @TableField("certificate")
    private String certificate;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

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
