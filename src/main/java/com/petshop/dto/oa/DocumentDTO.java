package com.petshop.dto.oa;

import com.petshop.enums.DocumentStatus;
import com.petshop.enums.DocumentType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 公文 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "公文 DTO")
public class DocumentDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "公文标题")
    private String title;

    @Schema(description = "公文内容")
    private String content;

    @Schema(description = "公文类型")
    private DocumentType type;

    @Schema(description = "公文编号")
    private String documentNo;

    @Schema(description = "发布人 ID")
    private Integer publisherId;

    @Schema(description = "发布人姓名")
    private String publisherName;

    @Schema(description = "发布部门")
    private String department;

    @Schema(description = "公文状态")
    private DocumentStatus status;

    @Schema(description = "附件 URL")
    private String attachmentUrl;

    @Schema(description = "阅读人数")
    private Integer readCount;

    @Schema(description = "是否需要确认")
    private Boolean needConfirm;

    @Schema(description = "确认人数")
    private Integer confirmCount;

    @Schema(description = "发布时间")
    private LocalDateTime publishedAt;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Schema(description = "已读状态（当前用户是否已读）")
    private Boolean isRead;

    @Schema(description = "已确认状态（当前用户是否已确认）")
    private Boolean isConfirmed;
}
