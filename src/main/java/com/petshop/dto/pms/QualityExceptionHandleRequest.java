package com.petshop.dto.pms;

import lombok.Data;

/**
 * 质量异常处理请求 DTO
 */
@Data
public class QualityExceptionHandleRequest {
    private Long id;
    private String handleResult;
    private String remark;
    private String handleType;
    private String reason;
}
