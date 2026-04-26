package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 资料分类 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "资料分类 DTO")
public class MaterialCategoryDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "分类名称")
    @NotBlank(message = "分类名称不能为空")
    private String categoryName;

    @Schema(description = "分类编码")
    @NotBlank(message = "分类编码不能为空")
    private String categoryCode;

    @Schema(description = "父分类 ID（0 表示一级分类）")
    @Builder.Default
    private Integer parentId = 0;

    @Schema(description = "分类层级")
    @Builder.Default
    private Integer level = 1;

    @Schema(description = "分类图标")
    private String icon;

    @Schema(description = "分类描述")
    private String description;

    @Schema(description = "排序值（数值越小越靠前）")
    @Builder.Default
    private Integer sort = 0;

    @Schema(description = "是否启用")
    @Builder.Default
    private Boolean enabled = true;

    @Schema(description = "资料数量")
    @Builder.Default
    private Integer materialCount = 0;

    @Schema(description = "子分类列表")
    private List<MaterialCategoryDTO> children;

    @Schema(description = "创建人 ID")
    private Integer creatorId;

    @Schema(description = "创建人姓名")
    private String creatorName;

    @Schema(description = "创建部门")
    private String department;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Schema(description = "是否系统默认分类")
    @Builder.Default
    private Boolean isSystem = false;

    @Schema(description = "分类路径（如：1/3/5）")
    private String path;

    @Schema(description = "是否允许上传")
    @Builder.Default
    private Boolean allowUpload = true;
}
