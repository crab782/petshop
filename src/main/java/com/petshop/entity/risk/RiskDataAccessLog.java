package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 数据访问日志实体
 * 用于记录数据访问的日志信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_data_access_log")
@Schema(description = "数据访问日志")
public class RiskDataAccessLog implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 用户 ID
     */
    @TableField("user_id")
    @Schema(description = "用户 ID")
    private Integer userId;

    /**
     * 实体类型
     */
    @TableField("entity_type")
    @Schema(description = "实体类型")
    private String entityType;

    /**
     * 实体 ID
     */
    @TableField("entity_id")
    @Schema(description = "实体 ID")
    private Integer entityId;

    /**
     * 操作类型
     */
    @TableField("action")
    @Schema(description = "操作类型：view/export/download/modify/delete/batch")
    private String action;

    /**
     * 数据类型
     */
    @TableField("data_type")
    @Schema(description = "数据类型")
    private String dataType;

    /**
     * 数据条数
     */
    @TableField("data_count")
    @Schema(description = "数据条数")
    private Integer dataCount;

    /**
     * IP 地址
     */
    @TableField("ip_address")
    @Schema(description = "IP 地址")
    private String ipAddress;

    /**
     * 用户代理
     */
    @TableField("user_agent")
    @Schema(description = "用户代理")
    private String userAgent;

    /**
     * 访问时间
     */
    @TableField("access_time")
    @Schema(description = "访问时间")
    private LocalDateTime accessTime;

    /**
     * 风险等级
     */
    @TableField("risk_level")
    @Schema(description = "风险等级：low/medium/high/critical")
    private String riskLevel;

    /**
     * 是否异常
     */
    @TableField("is_anomaly")
    @Schema(description = "是否异常")
    private Boolean isAnomaly;
}
