package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "公文阅读记录DTO")
public class DocumentReadDTO {

    @Schema(description = "记录ID")
    private Long id;

    @Schema(description = "公文ID")
    private Long documentId;

    @Schema(description = "用户ID")
    private Long userId;

    @Schema(description = "用户名")
    private String username;

    @Schema(description = "是否已确认")
    private Boolean confirmed;

    @Schema(description = "确认时间")
    private LocalDateTime confirmTime;

    @Schema(description = "阅读时间")
    private LocalDateTime readTime;

    @Schema(description = "备注")
    private String remark;
}
