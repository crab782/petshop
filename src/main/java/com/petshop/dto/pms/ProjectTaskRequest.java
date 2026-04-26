package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

/**
 * 项目任务请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectTaskRequest {
    private Integer id;
    
    @NotNull(message = "项目 ID 不能为空")
    private Integer projectId;
    
    @NotBlank(message = "任务编号不能为空")
    @Size(max = 50, message = "任务编号长度不能超过 50 字符")
    private String taskNo;
    
    @NotBlank(message = "任务名称不能为空")
    @Size(max = 200, message = "任务名称长度不能超过 200 字符")
    private String taskName;
    
    @Size(max = 50, message = "任务类型长度不能超过 50 字符")
    private String taskType;
    
    @NotNull(message = "优先级不能为空")
    private Integer priority;
    
    @Size(max = 2000, message = "描述长度不能超过 2000 字符")
    private String description;
    
    private Integer assigneeId;
    
    private LocalDate startDate;
    
    private LocalDate endDate;
    
    private Integer estimatedHours;
    
    @Size(max = 1000, message = "交付物长度不能超过 1000 字符")
    private String deliverables;
    
    private Integer dependencyTaskId;
    
    private Integer parentTaskId;
    
    private Integer sortOrder;
    
    @NotNull(message = "状态不能为空")
    private Integer status;
}
