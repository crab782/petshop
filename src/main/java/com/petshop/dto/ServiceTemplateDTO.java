package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "服务模板DTO")
public class ServiceTemplateDTO {

    @Schema(description = "模板ID")
    private Integer id;

    @Schema(description = "模板名称")
    private String templateName;

    @Schema(description = "分类ID")
    private Integer categoryId;

    @Schema(description = "分类名称")
    private String categoryName;

    @Schema(description = "描述")
    private String description;

    @Schema(description = "基础价格")
    private BigDecimal basePrice;

    @Schema(description = "基础时长（分钟）")
    private Integer baseDuration;

    @Schema(description = "状态：enabled-启用，disabled-禁用")
    private String status;

    @Schema(description = "模板类型")
    private String templateType;

    @Schema(description = "使用次数")
    private Integer usageCount;

    @Schema(description = "模板项目列表")
    private List<TemplateItemDTO> items;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TemplateItemDTO {
        private Integer id;
        private Integer templateId;
        private String itemName;
        private String description;
        private BigDecimal price;
        private Integer duration;
        private Integer sortOrder;
        private String status;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }
}
