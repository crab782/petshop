package com.petshop.entity.oa;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.VehicleStatus;
import com.petshop.enums.VehicleType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 车辆管理实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_vehicle")
@Schema(description = "车辆管理")
public class OaVehicle {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 车辆编号
     */
    @Schema(description = "车辆编号")
    private String vehicleNo;

    /**
     * 车牌号
     */
    @Schema(description = "车牌号")
    private String licensePlate;

    /**
     * 车辆名称
     */
    @Schema(description = "车辆名称")
    private String vehicleName;

    /**
     * 车辆类型
     */
    @Schema(description = "车辆类型")
    private VehicleType vehicleType;

    /**
     * 品牌型号
     */
    @Schema(description = "品牌型号")
    private String brandModel;

    /**
     * 颜色
     */
    @Schema(description = "颜色")
    private String color;

    /**
     * 车架号
     */
    @Schema(description = "车架号")
    private String vin;

    /**
     * 发动机号
     */
    @Schema(description = "发动机号")
    private String engineNo;

    /**
     * 购车日期
     */
    @Schema(description = "购车日期")
    private LocalDateTime purchaseDate;

    /**
     * 购车价格
     */
    @Schema(description = "购车价格")
    private BigDecimal purchasePrice;

    /**
     * 行驶里程（公里）
     */
    @Schema(description = "行驶里程")
    private BigDecimal mileage;

    /**
     * 排量（L）
     */
    @Schema(description = "排量")
    private BigDecimal displacement;

    /**
     * 座位数
     */
    @Schema(description = "座位数")
    private Integer seats;

    /**
     * 驾驶员 ID
     */
    @Schema(description = "驾驶员 ID")
    private Integer driverId;

    /**
     * 驾驶员姓名
     */
    @Schema(description = "驾驶员姓名")
    private String driverName;

    /**
     * 驾驶员电话
     */
    @Schema(description = "驾驶员电话")
    private String driverPhone;

    /**
     * 车辆状态
     */
    @Schema(description = "车辆状态")
    private VehicleStatus status;

    /**
     * 当前位置
     */
    @Schema(description = "当前位置")
    private String currentLocation;

    /**
     * 保险到期日期
     */
    @Schema(description = "保险到期日期")
    private LocalDateTime insuranceExpiryDate;

    /**
     * 保险公司
     */
    @Schema(description = "保险公司")
    private String insuranceCompany;

    /**
     * 保险单号
     */
    @Schema(description = "保险单号")
    private String insurancePolicyNo;

    /**
     * 年检到期日期
     */
    @Schema(description = "年检到期日期")
    private LocalDateTime inspectionExpiryDate;

    /**
     * 保养周期（公里）
     */
    @Schema(description = "保养周期")
    private Integer maintenanceInterval;

    /**
     * 上次保养日期
     */
    @Schema(description = "上次保养日期")
    private LocalDateTime lastMaintenanceDate;

    /**
     * 下次保养日期
     */
    @Schema(description = "下次保养日期")
    private LocalDateTime nextMaintenanceDate;

    /**
     * 备注
     */
    @Schema(description = "备注")
    private String remark;

    /**
     * 创建时间
     */
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
