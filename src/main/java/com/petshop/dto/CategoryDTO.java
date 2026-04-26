package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategoryDTO {
    private Integer id;
    private Integer merchantId;
    private String name;
    private String icon;
    private String description;
    private Integer sort;
    private String status;
    private Integer productCount;
    private String type;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
