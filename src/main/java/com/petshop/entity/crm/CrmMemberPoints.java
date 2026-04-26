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
@TableName("crm_member_points")
public class CrmMemberPoints implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("user_id")
    private Integer userId;

    @TableField("member_id")
    private Integer memberId;

    @TableField("total_points")
    private Integer totalPoints;

    @TableField("available_points")
    private Integer availablePoints;

    @TableField("used_points")
    private Integer usedPoints;

    @TableField("frozen_points")
    private Integer frozenPoints;

    @TableField("last_change_time")
    private LocalDateTime lastChangeTime;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
