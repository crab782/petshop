package com.petshop.entity.crm;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("crm_user_behavior")
public class CrmUserBehavior implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("user_id")
    private Integer userId;

    @TableField("behavior_type")
    private String behaviorType;

    @TableField("behavior_content")
    private String behaviorContent;

    @TableField("target_type")
    private String targetType;

    @TableField("target_id")
    private Integer targetId;

    @TableField("duration")
    private Integer duration;

    @TableField("device_type")
    private String deviceType;

    @TableField("ip_address")
    private String ipAddress;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
