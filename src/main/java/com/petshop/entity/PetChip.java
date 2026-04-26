package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 宠物芯片实体类
 * 用于记录宠物芯片信息，实现宠物身份识别
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pet_chip")
public class PetChip implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 芯片 ID，主键自增
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 芯片编码，全球唯一标识
     */
    @TableField("chip_code")
    private String chipCode;

    /**
     * 关联的宠物 ID
     */
    @TableField("pet_id")
    private Integer petId;

    /**
     * 植入日期
     */
    @TableField("implant_date")
    private LocalDateTime implantDate;

    /**
     * 植入机构/地点
     */
    @TableField("implant_location")
    private String implantLocation;

    /**
     * 芯片品牌
     */
    @TableField("chip_brand")
    private String chipBrand;

    /**
     * 是否激活：0-未激活，1-已激活
     */
    @TableField("is_active")
    private Boolean isActive;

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
