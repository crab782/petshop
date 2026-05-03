package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

/**
 * OA 文档 DTO
 */
@Data
public class OaDocumentDTO {
    private Long id;
    private String title;
    private String content;
    private String category;
    private Long authorId;
    private String authorName;
    private String status;
    private Integer readCount;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private List<Long> readerIds;
    private List<com.petshop.dto.OaDocumentReadDTO> readers;
}
