package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 公文阅读 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "公文阅读 DTO")
public class DocumentReadDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "公文 ID")
    private Integer documentId;

    @Schema(description = "阅读人 ID")
    private Integer readerId;

    @Schema(description = "阅读人姓名")
    private String readerName;

    @Schema(description = "阅读人部门")
    private String department;

    @Schema(description = "是否已确认")
    private Boolean isConfirmed;

    @Schema(description = "确认时间")
    private LocalDateTime confirmedAt;

    @Schema(description = "阅读时间")
    private LocalDateTime readAt;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
