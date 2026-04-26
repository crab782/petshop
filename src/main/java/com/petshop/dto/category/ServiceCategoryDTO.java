package com.petshop.dto.category;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceCategoryDTO {
    private Integer id;
    private Integer parentId;
    private Integer level;
    private String name;
    private String icon;
    private String description;
    private Integer sortOrder;
    private String status;
    private Integer isLeaf;
    private Integer serviceCount;
    private Integer childrenCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<ServiceCategoryDTO> children;
}
