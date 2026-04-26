package com.petshop.entity.erp.warehouse;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 仓库实体
 * 用于记录仓库基本信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_warehouse")
public class Warehouse implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 仓库 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 仓库编号
     */
    @TableField("warehouse_code")
    private String warehouseCode;

    /**
     * 仓库名称
     */
    @TableField("warehouse_name")
    private String warehouseName;

    /**
     * 仓库类型：main-主仓库/sub-分仓库/temp-临时仓库/cold-冷链仓库/dangerous-危险品仓库
     */
    @TableField("warehouse_type")
    private String warehouseType;

    /**
     * 仓库级别：level1-一级仓库/level2-二级仓库/level3-三级仓库
     */
    @TableField("warehouse_level")
    private String warehouseLevel;

    /**
     * 仓库状态：active-启用/inactive-停用/maintenance-维护中
     */
    @TableField("status")
    private String status;

    /**
     * 省份
     */
    @TableField("province")
    private String province;

    /**
     * 城市
     */
    @TableField("city")
    private String city;

    /**
     * 区县
     */
    @TableField("district")
    private String district;

    /**
     * 详细地址
     */
    @TableField("address")
    private String address;

    /**
     * 邮政编码
     */
    @TableField("postal_code")
    private String postalCode;

    /**
     * 仓库面积（平方米）
     */
    @TableField("area")
    private BigDecimal area;

    /**
     * 使用面积（平方米）
     */
    @TableField("used_area")
    private BigDecimal usedArea;

    /**
     * 可用面积（平方米）
     */
    @TableField("available_area")
    private BigDecimal availableArea;

    /**
     * 使用率
     */
    @TableField("usage_rate")
    private BigDecimal usageRate;

    /**
     * 容积（立方米）
     */
    @TableField("volume")
    private BigDecimal volume;

    /**
     * 承重（吨）
     */
    @TableField("load_capacity")
    private BigDecimal loadCapacity;

    /**
     * 仓库管理员 ID
     */
    @TableField("manager_id")
    private Integer managerId;

    /**
     * 仓库管理员姓名
     */
    @TableField("manager_name")
    private String managerName;

    /**
     * 联系人
     */
    @TableField("contact_person")
    private String contactPerson;

    /**
     * 联系电话
     */
    @TableField("contact_phone")
    private String contactPhone;

    /**
     * 邮箱
     */
    @TableField("email")
    private String email;

    /**
     * 温度范围（最低温度）
     */
    @TableField("min_temperature")
    private BigDecimal minTemperature;

    /**
     * 温度范围（最高温度）
     */
    @TableField("max_temperature")
    private BigDecimal maxTemperature;

    /**
     * 湿度范围（最低湿度）
     */
    @TableField("min_humidity")
    private BigDecimal minHumidity;

    /**
     * 湿度范围（最高湿度）
     */
    @TableField("max_humidity")
    private BigDecimal maxHumidity;

    /**
     * 是否冷链仓库
     */
    @TableField("is_cold_chain")
    private Boolean isColdChain;

    /**
     * 是否恒温仓库
     */
    @TableField("is_constant_temperature")
    private Boolean isConstantTemperature;

    /**
     * 是否危险品仓库
     */
    @TableField("is_dangerous")
    private Boolean isDangerous;

    /**
     * 是否保税仓库
     */
    @TableField("is_bonded")
    private Boolean isBonded;

    /**
     * 是否 GSP 认证
     */
    @TableField("is_gsp_certified")
    private Boolean isGspCertified;

    /**
     * GSP 认证有效期
     */
    @TableField("gsp_certify_expiry_date")
    private LocalDateTime gspCertifyExpiryDate;

    /**
     * 仓库简介
     */
    @TableField("description")
    private String description;

    /**
     * 仓库图片
     */
    @TableField("images")
    private String images;

    /**
     * 仓库布局图
     */
    @TableField("layout_image")
    private String layoutImage;

    /**
     * 启用日期
     */
    @TableField("enable_date")
    private LocalDateTime enableDate;

    /**
     * 关闭日期
     */
    @TableField("close_date")
    private LocalDateTime closeDate;

    /**
     * 关闭原因
     */
    @TableField("close_reason")
    private String closeReason;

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
