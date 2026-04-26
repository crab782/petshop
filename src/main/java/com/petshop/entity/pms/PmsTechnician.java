package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@TableName("pms_technician")
public class PmsTechnician {
    
    @TableId(type = IdType.AUTO)
    private Integer id;
    
    private Integer merchantId;
    
    private Integer userId;
    
    private String employeeNo;
    
    private String name;
    
    private String technicianType;
    
    private String level;
    
    private String phone;
    
    private String email;
    
    private String avatar;
    
    private String bio;
    
    @TableField(typeHandler = com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler.class)
    private List<String> specialization;
    
    @TableField(typeHandler = com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler.class)
    private List<String> certificates;
    
    private String workStatus;
    
    private LocalDate hireDate;
    
    private LocalDate resignationDate;
    
    private BigDecimal commissionRate;
    
    private BigDecimal baseSalary;
    
    private Integer totalServices;
    
    private BigDecimal totalRevenue;
    
    private BigDecimal avgRating;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
}
