package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 服务分类 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceCategoryDTO {
    private Integer id;
    private String categoryName;
    private String categoryCode;
    private Integer parentId;
    private Integer level;
    private String description;
    private String icon;
    private Integer sortOrder;
    private Integer status;
    private Integer merchantCount;
    private Integer serviceCount;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private List<ServiceCategoryDTO> children;
}
