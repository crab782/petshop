package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

/**
 * 资料分类 DTO
 */
@Data
@Schema(description = "资料分类 DTO")
public class OaMaterialCategoryDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "分类名称")
    private String name;

    @Schema(description = "父级分类 ID")
    private Integer parentId;

    @Schema(description = "分类图标")
    private String icon;

    @Schema(description = "分类描述")
    private String description;

    @Schema(description = "排序顺序")
    private Integer sortOrder;

    @Schema(description = "状态")
    private Integer status;

    @Schema(description = "资料数量")
    private Integer materialCount;
}
