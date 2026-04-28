package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.NoArgsConstructor;

import org.springframework.web.multipart.MultipartFile;

/**
 * 上传资料请求
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "上传资料请求")
public class UploadMaterialRequest {

    @NotBlank(message = "资料标题不能为空")
    @Schema(description = "资料标题", required = true)
    private String title;

    @Schema(description = "资料描述")
    private String description;

    @NotNull(message = "资料分类不能为空")
    @Schema(description = "资料分类（0-培训资料，1-制度文档，2-操作手册，3-模板文件）", required = true)
    private Integer category;

    @Schema(description = "资料标签")
    private String tags;

    @Schema(description = "上传的文件")
    private MultipartFile file;

    @Schema(description = "是否公开")
    private Boolean isPublic;

    @Schema(description = "备注")
    private String remark;
}
