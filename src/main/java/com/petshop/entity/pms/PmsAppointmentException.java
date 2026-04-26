package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pms_appointment_exception")
public class PmsAppointmentException implements Serializable {
    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("appointment_id")
    private Integer appointmentId;

    @TableField("exception_type")
    private String exceptionType;

    @TableField("description")
    private String description;

    @TableField("handler_id")
    private Integer handlerId;

    @TableField("handle_method")
    private String handleMethod;

    @TableField("handle_result")
    private String handleResult;

    @TableField("compensation_amount")
    private BigDecimal compensationAmount;

    @TableField("status")
    private String status = "pending";

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
