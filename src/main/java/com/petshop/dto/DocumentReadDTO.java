package com.petshop.dto;

import lombok.Data;

/**
 * 文档阅读 DTO
 */
@Data
public class DocumentReadDTO {
    private Long documentId;
    private Long userId;
    private String userName;
    private String status;
}
