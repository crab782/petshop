package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;

/**
 * 宠物身份 DTO 类
 * 用于宠物身份档案信息的数据传输
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PetIdentityDTO {

    /**
     * 身份档案 ID
     */
    private Integer id;

    /**
     * 用户 ID（宠物主人）
     */
    private Integer userId;

    /**
     * 用户名称（关联查询）
     */
    private String userName;

    /**
     * 商家 ID（服务提供方，可选）
     */
    private Integer merchantId;

    /**
     * 商家名称（关联查询）
     */
    private String merchantName;

    /**
     * 宠物名称
     */
    private String name;

    /**
     * 宠物类型：猫/狗/其他
     */
    private String type;

    /**
     * 宠物品种
     */
    private String breed;

    /**
     * 宠物年龄（单位：月）
     */
    private Integer age;

    /**
     * 宠物性别：male-公，female-母
     */
    private String gender;

    /**
     * 宠物毛色
     */
    private String color;

    /**
     * 宠物体重（单位：kg）
     */
    private Double weight;

    /**
     * 健康状况：healthy-健康，sick-患病，recovering-康复中
     */
    private String healthStatus;

    /**
     * 绝育状态：0-未绝育，1-已绝育
     */
    private Boolean sterilizationStatus;

    /**
     * 宠物描述/备注
     */
    private String description;

    /**
     * 宠物头像/照片 URL
     */
    private String avatar;

    /**
     * 是否走失：0-未走失，1-已走失
     */
    private Boolean isLost;

    /**
     * 关联的芯片 ID
     */
    private Integer chipId;

    /**
     * 芯片编码（关联查询）
     */
    private String chipCode;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
