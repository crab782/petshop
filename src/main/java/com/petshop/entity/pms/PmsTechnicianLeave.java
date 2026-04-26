package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("pms_technician_leave")
public class PmsTechnicianLeave {
    
    @TableId(type = IdType.AUTO)
    private Integer id;
    
    private Integer merchantId;
    
    private Integer technicianId;
    
    private String leaveType;
    
    private LocalDate startDate;
    
    private LocalDate endDate;
    
    private BigDecimal totalDays;
    
    private String reason;
    
    private Integer approverId;
    
    private String approveStatus;
    
    private LocalDateTime approveTime;
    
    private String remarks;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
}
