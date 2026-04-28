package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KnowledgeBaseSearchRequest {

    private String keyword;

    private String category;

    private String status;

    private String authorName;

    private Integer pageNum = 1;

    private Integer pageSize = 10;

    private String sortBy = "createdAt";

    private String sortOrder = "desc";
}
