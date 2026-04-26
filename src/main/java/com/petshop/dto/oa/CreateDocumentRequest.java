package com.petshop.dto.oa;

import com.petshop.enums.DocumentType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 创建公文请求
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "创建公文请求")
public class CreateDocumentRequest {

    @NotBlank(message = "公文标题不能为空")
    @Schema(description = "公文标题", required = true)
    private String title;

    @NotBlank(message = "公文内容不能为空")
    @Schema(description = "公文内容", required = true)
    private String content;

    @NotNull(message = "公文类型不能为空")
    @Schema(description = "公文类型", required = true)
    private DocumentType type;

    @Schema(description = "发布部门")
    private String department;

    @Schema(description = "附件 URL")
    private String attachmentUrl;

    @Schema(description = "是否需要确认")
    private Boolean needConfirm;

    @Schema(description = "接收人 ID 列表")
    private java.util.List<Integer> receiverIds;
}
