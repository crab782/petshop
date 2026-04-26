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
@TableName("crm_customer")
public class CrmCustomer implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("user_id")
    private Integer userId;

    @TableField("customer_no")
    private String customerNo;

    @TableField("name")
    private String name;

    @TableField("gender")
    private String gender;

    @TableField("birthday")
    private LocalDate birthday;

    @TableField("phone")
    private String phone;

    @TableField("email")
    private String email;

    @TableField("wechat")
    private String wechat;

    @TableField("qq")
    private String qq;

    @TableField("source")
    private String source;

    @TableField("level")
    private String level;

    @TableField("join_date")
    private LocalDate joinDate;

    @TableField("total_consumption")
    private BigDecimal totalConsumption;

    @TableField("consumption_count")
    private Integer consumptionCount;

    @TableField("last_consumption_date")
    private LocalDate lastConsumptionDate;

    @TableField("points")
    private Integer points;

    @TableField("status")
    private String status = "active";

    @TableField("tags")
    private String tags;

    @TableField("remark")
    private String remark;

    @TableField("owner_id")
    private Integer ownerId;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private User user;

    @TableField(exist = false)
    private Admin owner;
}
