package com.petshop.entity.promotion;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 拼团成员实体
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("promotion_group_member")
public class PromotionGroupMember implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("group_order_id")
    private Integer groupOrderId;

    @TableField("group_no")
    private String groupNo;

    @TableField("user_id")
    private Integer userId;

    @TableField("is_leader")
    private Boolean isLeader;

    @TableField("joined_at")
    private LocalDateTime joinedAt;
}
