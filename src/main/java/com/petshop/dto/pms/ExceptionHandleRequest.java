package com.petshop.dto.pms;

import lombok.Data;

/**
 * 异常处理请求 DTO
 */
@Data
public class ExceptionHandleRequest {
    private Long exceptionId;
    private String handleType;
    private String handleResult;
    private String reason;
    private String remark;
    private Long handlerId;
}
