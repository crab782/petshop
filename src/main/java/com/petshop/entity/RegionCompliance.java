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

    @TableId(type = IdType.AUTO)
    private Long id;

    private String regionCode;

    private String complianceType;

    private String complianceName;

    private String description;

    private String requirements;

    private Boolean mandatory;

    private String status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
