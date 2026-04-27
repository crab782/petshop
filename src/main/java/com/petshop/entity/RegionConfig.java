package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 地域配置实体类
 */
@Data
@TableName("region_config")
public class RegionConfig {

    /**
     * 主键ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;

    /**
     * 地域代码（如CN, US, JP等）
     */
    private String regionCode;

    /**
     * 地域名称
     */
    private String regionName;

    /**
     * 默认语言代码
     */
    private String defaultLanguage;

    /**
     * 默认货币代码
     */
    private String defaultCurrency;

    /**
     * 时区（如Asia/Shanghai, America/New_York等）
     */
    private String timezone;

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
