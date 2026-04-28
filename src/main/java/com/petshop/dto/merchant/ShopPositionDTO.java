package com.petshop.dto.merchant;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 店铺职位 DTO
 */
@Data
public class ShopPositionDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 职位 ID
     */
    private Integer id;

    /**
     * 店铺 ID
     */
    private Integer shopId;

    /**
     * 职位名称
     */
    @NotBlank(message = "职位名称不能为空")
    @Size(max = 50, message = "职位名称不能超过 50 字符")
    private String positionName;

    /**
     * 职位描述
     */
    @Size(max = 500, message = "职位描述不能超过 500 字符")
    private String description;

    /**
     * 职责说明
     */
    @Size(max = 1000, message = "职责说明不能超过 1000 字符")
    private String responsibilities;

    /**
     * 任职要求
     */
    @Size(max = 1000, message = "任职要求不能超过 1000 字符")
    private String requirements;

    /**
     * 薪资范围（最小）
     */
    private BigDecimal minSalary;

    /**
     * 薪资范围（最大）
     */
    private BigDecimal maxSalary;

    /**
     * 职位级别
     */
    private Integer level;

    /**
     * 排序
     */
    private Integer sort;

    /**
     * 职位状态：active/inactive
     */
    private String status;

    /**
     * 创建时间
     */
    private java.time.LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private java.time.LocalDateTime updatedAt;
}
