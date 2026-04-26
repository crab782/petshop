package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;

/**
 * 宠物芯片 DTO 类
 * 用于宠物芯片信息的数据传输
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PetChipDTO {

    /**
     * 芯片 ID
     */
    private Integer id;

    /**
     * 芯片编码，全球唯一标识
     */
    private String chipCode;

    /**
     * 关联的宠物 ID
     */
    private Integer petId;

    /**
     * 宠物名称（关联查询）
     */
    private String petName;

    /**
     * 植入日期
     */
    private LocalDateTime implantDate;

    /**
     * 植入机构/地点
     */
    private String implantLocation;

    /**
     * 芯片品牌
     */
    private String chipBrand;

    /**
     * 是否激活：0-未激活，1-已激活
     */
    private Boolean isActive;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
