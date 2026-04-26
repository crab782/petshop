package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;

import java.time.LocalDate;

/**
 * PMS 通用查询请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PmsQueryRequest {
    @Min(value = 1, message = "页码最小值为 1")
    private Integer pageNum = 1;
    
    @Min(value = 1, message = "每页条数最小值为 1")
    @Max(value = 100, message = "每页条数最大值为 100")
    private Integer pageSize = 10;
    
    private String keyword;
    
    private Integer status;
    
    private Integer type;
    
    private Integer merchantId;
    
    private String startDate;
    
    private String endDate;
    
    private String sortBy;
    
    private String sortOrder;
}
