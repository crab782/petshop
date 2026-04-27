package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 地域合规实体类
 */
@Data
@TableName("region_compliance")
public class RegionCompliance {

    /**
     * 主键ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;

    /**
     * 地域代码
     */
    private String regionCode;

    /**
     * 合规类型（如data_privacy, payment, tax等）
     */
    private String complianceType;

    /**
     * 合规名称
     */
    private String complianceName;

    /**
     * 描述
     */
    private String description;

    /**
     * 要求内容（JSON格式）
     */
    private String requirements;

    /**
     * 状态（enabled/disabled）
     */
    private String status;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
