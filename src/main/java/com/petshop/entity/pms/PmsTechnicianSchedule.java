package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Data
@TableName("pms_technician_schedule")
public class PmsTechnicianSchedule {
    
    @TableId(type = IdType.AUTO)
    private Integer id;
    
    private Integer merchantId;
    
    private Integer technicianId;
    
    private LocalDate workDate;
    
    private String shiftType;
    
    private LocalTime startTime;
    
    private LocalTime endTime;
    
    private BigDecimal workHours;
    
    private String status;
    
    private LocalDateTime actualClockIn;
    
    private LocalDateTime actualClockOut;
    
    private String notes;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
}
