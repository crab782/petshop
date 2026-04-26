package com.petshop.dto;

import lombok.Data;

/**
 * 文档统计 DTO
 */
@Data
public class DocumentStatsDTO {
    private Long totalDocuments;
    private Long totalReads;
    private Long unreadCount;
    private Double readRate;
}
