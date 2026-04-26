package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("pms_service_improvement")
public class PmsServiceImprovement {
    
    @TableId(type = IdType.AUTO)
    private Integer id;
    
    private Integer merchantId;
    
    private String sourceType;
    
    private Integer sourceId;
    
    private String problemDescription;
    
    private String rootCause;
    
    private String improvementPlan;
    
    private String expectedEffect;
    
    private String responsiblePerson;
    
    private LocalDate deadline;
    
    private String implementationStatus;
    
    private String effectEvaluation;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
}
