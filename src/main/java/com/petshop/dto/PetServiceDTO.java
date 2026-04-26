package com.petshop.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/**
 * 宠物服务数据传输对象
 * 用于服务的创建、更新和查询操作
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PetServiceDTO {

    /**
     * 服务 ID
     */
    private Integer id;

    /**
     * 商家 ID
     */
    @NotNull(message = "商家 ID 不能为空")
    private Integer merchantId;

    /**
     * 服务名称
     */
    @NotBlank(message = "服务名称不能为空")
    @Size(max = 100, message = "服务名称长度不能超过 100 个字符")
    private String name;

    /**
     * 服务描述
     */
    @Size(max = 1000, message = "服务描述长度不能超过 1000 个字符")
    private String description;

    /**
     * 服务价格
     */
    @NotNull(message = "服务价格不能为空")
    @DecimalMin(value = "0.00", message = "服务价格必须大于等于 0")
    private BigDecimal price;

    /**
     * 服务时长（分钟）
     */
    @NotNull(message = "服务时长不能为空")
    @Min(value = 1, message = "服务时长必须大于 0")
    private Integer duration;

    /**
     * 服务分类
     */
    private String category;

    /**
     * 服务图片 URL
     */
    private String image;

    /**
     * 服务状态：enabled-启用，disabled-禁用
     */
    @Builder.Default
    private String status = "enabled";

    /**
     * 服务类型：boarding-寄养/training-训练/transportation-出行/funeral-殡葬/other-其他
     */
    @NotBlank(message = "服务类型不能为空")
    private String serviceType;

    /**
     * 最大服务容量（如床位数量）
     */
    @Min(value = 1, message = "最大容量必须大于 0")
    private Integer maxCapacity;

    /**
     * 可用容量
     */
    @Min(value = 0, message = "可用容量不能小于 0")
    private Integer availableCapacity;

    /**
     * 服务距离（km，用于出行服务）
     */
    @DecimalMin(value = "0.0", message = "服务距离必须大于等于 0")
    private Double distance;

    /**
     * 服务要求说明
     */
    @Size(max = 500, message = "服务要求说明长度不能超过 500 个字符")
    private String requirements;

    /**
     * 设备要求
     */
    @Size(max = 500, message = "设备要求长度不能超过 500 个字符")
    private String equipment;

    /**
     * 商家名称（只读字段，用于展示）
     */
    private String merchantName;
}
