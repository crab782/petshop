package com.petshop.dto;

import lombok.Data;

/**
 * OA 文档请求 DTO
 */
@Data
public class OaDocumentRequest {
    private Long id;
    private String title;
    private String content;
    private String category;
    private Long authorId;
    private String status;
}
