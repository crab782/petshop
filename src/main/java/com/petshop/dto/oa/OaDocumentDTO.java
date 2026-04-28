package com.petshop.dto.oa;

import lombok.Data;
import java.time.LocalDateTime;

/**
 * OA 文档 DTO
 */
@Data
public class OaDocumentDTO {
    private Integer id;
    private String title;
    private String content;
    private String type;
    private String status;
    private Integer creatorId;
    private String creatorName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
