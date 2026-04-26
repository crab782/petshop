package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("pms_technician_commission")
public class PmsTechnicianCommission {
    
    @TableId(type = IdType.AUTO)
    private Integer id;
    
    private Integer merchantId;
    
    private Integer technicianId;
    
    private String settlementPeriod;
    
    private LocalDate settlementDate;
    
    private Integer totalServices;
    
    private BigDecimal totalRevenue;
    
    private BigDecimal baseCommission;
    
    private BigDecimal bonusCommission;
    
    private BigDecimal deduction;
    
    private BigDecimal actualCommission;
    
    private String paymentStatus;
    
    private LocalDate paymentDate;
    
    private String notes;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
}
