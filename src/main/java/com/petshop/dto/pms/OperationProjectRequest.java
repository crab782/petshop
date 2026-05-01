package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 运营项目请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OperationProjectRequest {
    private Integer id;
    
    @NotBlank(message = "项目编号不能为空")
    @Size(max = 50, message = "项目编号长度不能超过 50 字符")
    private String projectNo;
    
    @NotBlank(message = "项目名称不能为空")
    @Size(max = 200, message = "项目名称长度不能超过 200 字符")
    private String projectName;
    
    @NotBlank(message = "项目类型不能为空")
    @Size(max = 50, message = "项目类型长度不能超过 50 字符")
    private String projectType;
    
    @NotNull(message = "优先级不能为空")
    private Integer priority;
    
    @Size(max = 2000, message = "描述长度不能超过 2000 字符")
    private String description;
    
    @Size(max = 2000, message = "目标长度不能超过 2000 字符")
    private String goals;
    
    private Integer ownerId;
    
    private Integer merchantId;
    
    @Size(max = 1000, message = "目标受众长度不能超过 1000 字符")
    private String targetAudience;
    
    @Size(max = 2000, message = "预期成果长度不能超过 2000 字符")
    private String expectedResult;
    
    private Long managerId;
    
    private LocalDate startDate;
    
    private LocalDate endDate;
    
    @DecimalMin(value = "0.00", message = "预算不能为负数")
    private BigDecimal budget;
    
    @NotNull(message = "状态不能为空")
    private Integer status;
    
    @NotNull(message = "风险级别不能为空")
    private Integer riskLevel;
}
