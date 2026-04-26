package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

@Data
@TableName("pms_technician_assessment")
public class PmsTechnicianAssessment {
    
    @TableId(type = IdType.AUTO)
    private Integer id;
    
    private Integer merchantId;
    
    private Integer technicianId;
    
    private String assessmentType;
    
    private String assessmentPeriod;
    
    private LocalDate assessmentDate;
    
    @TableField(typeHandler = com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler.class)
    private Map<String, Object> kpiScores;
    
    private BigDecimal totalScore;
    
    private String performanceLevel;
    
    private BigDecimal bonusAmount;
    
    private String feedback;
    
    private String improvementPlan;
    
    private Integer assessorId;
    
    private Integer status;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
}
