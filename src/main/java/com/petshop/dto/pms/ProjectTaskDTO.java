package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 项目任务 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectTaskDTO {
    private Integer id;
    private Integer projectId;
    private String projectNo;
    private String projectName;
    private String taskNo;
    private String taskName;
    private String taskType;
    private Integer priority;
    private Integer status;
    private String description;
    private Integer assigneeId;
    private String assigneeName;
    private Integer creatorId;
    private String creatorName;
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalDate actualStartDate;
    private LocalDate actualEndDate;
    private Integer progress;
    private Integer estimatedHours;
    private Integer actualHours;
    private String deliverables;
    private Integer dependencyTaskId;
    private Integer parentTaskId;
    private Integer sortOrder;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
