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
@TableName("pms_service_package_item")
public class PmsServicePackageItem implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("package_id")
    private Integer packageId;

    @TableField("service_item_id")
    private Integer serviceItemId;

    @TableField("quantity")
    private Integer quantity;

    @TableField("sequence")
    private Integer sequence;

    @TableField("is_required")
    private Integer isRequired;

    @TableField("discount_rate")
    private BigDecimal discountRate;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
