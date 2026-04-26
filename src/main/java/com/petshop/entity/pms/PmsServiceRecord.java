package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@TableName("pms_service_record")
public class PmsServiceRecord {
    
    @TableId(type = IdType.AUTO)
    private Integer id;
    
    private Integer merchantId;
    
    private Integer appointmentId;
    
    private Integer userId;
    
    private Integer petId;
    
    private Integer technicianId;
    
    private Integer serviceItemId;
    
    private String recordNo;
    
    private LocalDateTime startTime;
    
    private LocalDateTime endTime;
    
    private Integer actualDuration;
    
    private String status;
    
    private String serviceResult;
    
    @TableField(typeHandler = com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler.class)
    private List<String> beforePhotos;
    
    @TableField(typeHandler = com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler.class)
    private List<String> afterPhotos;
    
    private BigDecimal qualityScore;
    
    private Integer customerSatisfaction;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
}
