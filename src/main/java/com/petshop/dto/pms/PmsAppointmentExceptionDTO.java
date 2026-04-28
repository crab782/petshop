package com.petshop.dto.pms;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "预约异常DTO")
public class PmsAppointmentExceptionDTO {

    @Schema(description = "异常ID")
    private Long id;

    @Schema(description = "预约ID")
    private Long appointmentId;

    @Schema(description = "异常类型")
    private String exceptionType;

    @Schema(description = "异常描述")
    private String description;

    @Schema(description = "处理状态")
    private String status;

    @Schema(description = "处理结果")
    private String handleResult;

    @Schema(description = "处理人ID")
    private Long handlerId;

    @Schema(description = "处理时间")
    private LocalDateTime handleTime;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
