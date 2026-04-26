package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

/**
 * 优化建议请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ImprovementSuggestionRequest {
    private Integer id;
    
    @NotNull(message = "来源类型不能为空")
    private Integer sourceType;
    
    private Integer sourceId;
    
    @NotBlank(message = "建议分类不能为空")
    @Size(max = 50, message = "建议分类长度不能超过 50 字符")
    private String category;
    
    @NotBlank(message = "建议标题不能为空")
    @Size(max = 200, message = "建议标题长度不能超过 200 字符")
    private String title;
    
    @NotBlank(message = "建议描述不能为空")
    @Size(max = 2000, message = "建议描述长度不能超过 2000 字符")
    private String description;
    
    @Size(max = 2000, message = "当前问题长度不能超过 2000 字符")
    private String currentIssue;
    
    @Size(max = 2000, message = "解决方案长度不能超过 2000 字符")
    private String proposedSolution;
    
    @NotNull(message = "优先级不能为空")
    private Integer priority;
    
    @NotNull(message = "严重程度不能为空")
    private Integer severityLevel;
    
    private Integer merchantId;
    
    private Integer assigneeId;
    
    @NotNull(message = "影响级别不能为空")
    private Integer impactLevel;
    
    private BigDecimal estimatedBenefit;
    
    @NotNull(message = "状态不能为空")
    private Integer status;
}
