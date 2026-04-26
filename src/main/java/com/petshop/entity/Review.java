package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("review")
public class Review implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("user_id")
    private Integer userId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("service_id")
    private Integer serviceId;

    @TableField("appointment_id")
    private Integer appointmentId;

    @TableField("rating")
    private Integer rating;

    @TableField("comment")
    private String comment;

    @TableField("reply_content")
    private String replyContent;

    @TableField("reply_time")
    private LocalDateTime replyTime;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField("status")
    private String status = "pending";
    
    @TableField(exist = false)
    private User user;
    
    @TableField(exist = false)
    private Merchant merchant;
    
    @TableField(exist = false)
    private PetService service;
    
    @TableField(exist = false)
    private Appointment appointment;
}
