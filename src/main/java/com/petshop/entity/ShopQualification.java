package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 店铺资质表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("shop_qualification")
public class ShopQualification implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 资质 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 店铺 ID
     */
    @TableField("shop_id")
    private Long shopId;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 资质类型：1-营业执照，2-食品经营许可证，3-动物防疫合格证，4-其他
     */
    @TableField("qualification_type")
    private Integer qualificationType;

    /**
     * 资质名称
     */
    @TableField("qualification_name")
    private String qualificationName;

    /**
     * 资质编号
     */
    @TableField("qualification_number")
    private String qualificationNumber;

    /**
     * 资质图片 URL
     */
    @TableField("qualification_image")
    private String qualificationImage;

    /**
     * 发证机关
     */
    @TableField("issuing_authority")
    private String issuingAuthority;

    /**
     * 有效期开始日期
     */
    @TableField("valid_from")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime validFrom;

    /**
     * 有效期结束日期
     */
    @TableField("valid_to")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime validTo;

    /**
     * 状态：0-无效，1-有效，2-过期
     */
    @TableField("status")
    private Integer status;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
