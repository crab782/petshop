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
@TableName("risk_warning_record")
public class WarningRecord implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("config_id")
    private Long configId;

    @TableField("warning_type")
    private String warningType;

    @TableField("warning_level")
    private String warningLevel;

    @TableField("warning_content")
    private String warningContent;

    @TableField("status")
    private String status;

    @TableField("handle_result")
    private String handleResult;

    @TableField(value = "warning_time", fill = FieldFill.INSERT)
    private LocalDateTime warningTime;

    @TableField(value = "handle_time")
    private LocalDateTime handleTime;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
