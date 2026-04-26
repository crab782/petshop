package com.petshop.dto.oa;

import com.petshop.enums.DocumentType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * 公文创建/更新请求
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "公文创建/更新请求")
public class OaDocumentRequest {

    @NotBlank(message = "公文标题不能为空")
    @Schema(description = "公文标题", required = true, example = "关于 2024 年春节放假的通知")
    private String title;

    @NotBlank(message = "公文内容不能为空")
    @Schema(description = "公文内容", required = true, example = "根据公司安排，2024 年春节放假安排如下...")
    private String content;

    @NotNull(message = "公文类型不能为空")
    @Schema(description = "公文类型", required = true, example = "NOTICE")
    private DocumentType type;

    @Schema(description = "发布部门", example = "行政部")
    private String department;

    @Schema(description = "附件 URL", example = "http://example.com/files/notice.pdf")
    private String attachmentUrl;

    @Schema(description = "是否需要确认", example = "true")
    @Builder.Default
    private Boolean needConfirm = false;

    @Schema(description = "接收人 ID 列表（为空则表示所有人）")
    private List<Integer> receiverIds;
}
