package com.petshop.entity.erp.warehouse;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 出库记录实体类 (存根)
 */
@Data
@TableName("erp_stock_out_record")
public class StockOutRecord {
    
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;
    
    private String recordNo;
    
    private Long warehouseId;
    
    private Long productId;
    
    private Integer quantity;
    
    private String status;
    
    private LocalDateTime outTime;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
