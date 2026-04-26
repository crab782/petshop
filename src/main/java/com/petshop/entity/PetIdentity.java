package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 宠物身份实体类
 * 用于记录宠物的详细身份信息和档案
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pet_identity")
public class PetIdentity implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 身份档案 ID，主键自增
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 用户 ID（宠物主人）
     */
    @TableField("user_id")
    private Integer userId;

    /**
     * 商家 ID（服务提供方，可选）
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 宠物名称
     */
    @TableField("name")
    private String name;

    /**
     * 宠物类型：猫/狗/其他
     */
    @TableField("type")
    private String type;

    /**
     * 宠物品种
     */
    @TableField("breed")
    private String breed;

    /**
     * 宠物年龄（单位：月）
     */
    @TableField("age")
    private Integer age;

    /**
     * 宠物性别：male-公，female-母
     */
    @TableField("gender")
    private String gender;

    /**
     * 宠物毛色
     */
    @TableField("color")
    private String color;

    /**
     * 宠物体重（单位：kg）
     */
    @TableField("weight")
    private Double weight;

    /**
     * 健康状况：healthy-健康，sick-患病，recovering-康复中
     */
    @TableField("health_status")
    private String healthStatus;

    /**
     * 绝育状态：0-未绝育，1-已绝育
     */
    @TableField("sterilization_status")
    private Boolean sterilizationStatus;

    /**
     * 宠物描述/备注
     */
    @TableField("description")
    private String description;

    /**
     * 宠物头像/照片 URL
     */
    @TableField("avatar")
    private String avatar;

    /**
     * 是否走失：0-未走失，1-已走失
     */
    @TableField("is_lost")
    private Boolean isLost;

    /**
     * 关联的芯片 ID
     */
    @TableField("chip_id")
    private Integer chipId;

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
