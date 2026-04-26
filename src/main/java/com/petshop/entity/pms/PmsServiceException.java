package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("pms_service_exception")
public class PmsServiceException {
    
    @TableId(type = IdType.AUTO)
    private Integer id;
    
    private Integer merchantId;
    
    private Integer recordId;
    
    private Integer appointmentId;
    
    private String exceptionType;
    
    private String description;
    
    private String severityLevel;
    
    private Integer reporterId;
    
    private LocalDateTime reportTime;
    
    private Integer handlerId;
    
    private String handlePlan;
    
    private String handleProcess;
    
    private String handleResult;
    
    private BigDecimal compensationAmount;
    
    private BigDecimal lossAmount;
    
    private String status;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
}
