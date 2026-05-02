package com.petshop.entity.category;

import com.baomidou.mybatisplus.annotation.*;
import com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.Map;

@Data
@TableName(value = "category_operation_log", autoResultMap = true)
public class CategoryOperationLog implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("operator_id")
    private Integer operatorId;

    @TableField("operator_type")
    private String operatorType;

    @TableField("operation_type")
    private String operationType;

    @TableField("target_type")
    private String targetType;

    @TableField("target_id")
    private Integer targetId;

    @TableField(value = "operation_detail", typeHandler = JacksonTypeHandler.class)
    private Map<String, Object> operationDetail;

    @TableField("ip_address")
    private String ipAddress;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    public void warn(String message, String detail) {
        this.operationType = "WARN";
        if (this.operationDetail == null) {
            this.operationDetail = new java.util.HashMap<>();
        }
        this.operationDetail.put("message", message);
        this.operationDetail.put("detail", detail);
    }
}
