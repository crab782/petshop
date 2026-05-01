package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("crm_member")
public class CrmMember implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("user_id")
    private Integer userId;

    @TableField("member_no")
    private String memberNo;

    @TableField("member_name")
    private String memberName;

    @TableField("phone")
    private String phone;

    @TableField("level_id")
    private Integer levelId;

    @TableField("points")
    private Integer points;

    @TableField("total_points")
    private Integer totalPoints;

    @TableField("consumed_points")
    private Integer consumedPoints;

    @TableField("total_consumption")
    private BigDecimal totalConsumption;

    @TableField("consumption_count")
    private Integer consumptionCount;

    @TableField("last_consumption_date")
    private LocalDate lastConsumptionDate;

    @TableField("join_date")
    private LocalDate joinDate;

    @TableField("expire_date")
    private LocalDate expireDate;

    @TableField("status")
    private String status = "active";

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private User user;

    @TableField(exist = false)
    private CrmMemberLevel level;
}
