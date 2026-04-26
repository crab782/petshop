package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 宠物免疫实体类
 * 用于记录宠物的疫苗接种和免疫信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pet_immunity")
public class PetImmunity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 免疫记录 ID，主键自增
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 关联的宠物 ID
     */
    @TableField("pet_id")
    private Integer petId;

    /**
     * 疫苗名称
     */
    @TableField("vaccine_name")
    private String vaccineName;

    /**
     * 疫苗批次号
     */
    @TableField("vaccine_batch")
    private String vaccineBatch;

    /**
     * 接种日期
     */
    @TableField("immunity_date")
    private LocalDateTime immunityDate;

    /**
     * 有效期（单位：月）
     */
    @TableField("validity_period")
    private Integer validityPeriod;

    /**
     * 下次接种日期
     */
    @TableField("next_immunity_date")
    private LocalDateTime nextImmunityDate;

    /**
     * 接种兽医 ID
     */
    @TableField("veterinary_id")
    private Integer veterinaryId;

    /**
     * 免疫证明/证书 URL
     */
    @TableField("immunity_certificate")
    private String immunityCertificate;

    /**
     * 是否有效：0-无效，1-有效
     */
    @TableField("is_valid")
    private Boolean isValid;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
