package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("pms_technician_training")
public class PmsTechnicianTraining {
    
    @TableId(type = IdType.AUTO)
    private Integer id;
    
    private Integer merchantId;
    
    private Integer technicianId;
    
    private String trainingType;
    
    private String trainingName;
    
    private String trainingContent;
    
    private String trainer;
    
    private LocalDateTime startDate;
    
    private LocalDateTime endDate;
    
    private Integer duration;
    
    private String trainingResult;
    
    private Integer certificateObtained;
    
    private BigDecimal trainingCost;
    
    private Integer status;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
}
