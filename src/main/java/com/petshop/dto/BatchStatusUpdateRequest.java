package com.petshop.dto;

import lombok.Data;

import java.util.List;

/**
 * 批量更新状态请求 DTO
 */
@Data
public class BatchStatusUpdateRequest {
    
    /**
     * ID 列表
     */
    private List<Integer> ids;
    
    /**
     * 目标状态
     */
    private String status;
}
