package com.petshop.entity.audit;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * IP 黑名单实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("audit_ip_blacklist")
public class AuditIpBlacklist implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("ip_address")
    private String ipAddress;

    @TableField("ip_range")
    private String ipRange;

    @TableField("block_type")
    private String blockType;

    @TableField("block_reason")
    private String blockReason;

    @TableField("block_level")
    private String blockLevel;

    @TableField("related_event")
    private String relatedEvent;

    @TableField("evidence_data")
    private String evidenceData;

    @TableField("enabled")
    private Boolean enabled;

    @TableField("expire_at")
    private LocalDateTime expireAt;

    @TableField("hit_count")
    private Integer hitCount;

    @TableField("operator_id")
    private Integer operatorId;

    @TableField("operator_name")
    private String operatorName;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
