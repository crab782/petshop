package com.petshop.dto.pms;

import lombok.Data;
import java.time.LocalDateTime;

/**
 * 质量异常 DTO
 */
@Data
public class QualityExceptionDTO {
    private Long id;
    private String exceptionType;
    private String description;
    private String severity;
    private String status;
    private LocalDateTime detectedAt;
    private LocalDateTime handledAt;
    private String handlerName;
    private String handleResult;
}
