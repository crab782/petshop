package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_attack_record")
public class AttackRecord implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("attack_type")
    private String attackType;

    @TableField("source_ip")
    private String sourceIp;

    @TableField("target_url")
    private String targetUrl;

    @TableField("attack_payload")
    private String attackPayload;

    @TableField("status")
    private String status;

    @TableField("block_reason")
    private String blockReason;

    @TableField(value = "attack_time", fill = FieldFill.INSERT)
    private LocalDateTime attackTime;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
