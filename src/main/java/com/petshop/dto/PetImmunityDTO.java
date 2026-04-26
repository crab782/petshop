package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;

/**
 * 宠物免疫 DTO 类
 * 用于宠物免疫和疫苗接种信息的数据传输
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PetImmunityDTO {

    /**
     * 免疫记录 ID
     */
    private Integer id;

    /**
     * 关联的宠物 ID
     */
    private Integer petId;

    /**
     * 宠物名称（关联查询）
     */
    private String petName;

    /**
     * 疫苗名称
     */
    private String vaccineName;

    /**
     * 疫苗批次号
     */
    private String vaccineBatch;

    /**
     * 接种日期
     */
    private LocalDateTime immunityDate;

    /**
     * 有效期（单位：月）
     */
    private Integer validityPeriod;

    /**
     * 下次接种日期
     */
    private LocalDateTime nextImmunityDate;

    /**
     * 接种兽医 ID
     */
    private Integer veterinaryId;

    /**
     * 接种兽医名称（关联查询）
     */
    private String veterinaryName;

    /**
     * 免疫证明/证书 URL
     */
    private String immunityCertificate;

    /**
     * 是否有效：0-无效，1-有效
     */
    private Boolean isValid;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;
}
