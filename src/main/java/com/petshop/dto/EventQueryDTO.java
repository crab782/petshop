package com.petshop.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class EventQueryDTO {

    private String eventName;

    private String eventCategory;

    private Long userId;

    private String sessionId;

    private String deviceId;

    private String deviceType;

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    @Min(value = 1, message = "页码最小为1")
    private Integer page = 1;

    @Min(value = 1, message = "每页数量最小为1")
    @Max(value = 100, message = "每页数量最大为100")
    private Integer size = 20;

    private String sortBy = "timestamp";

    @Pattern(regexp = "^(asc|desc)$", message = "排序方式只能是asc或desc")
    private String sortOrder = "desc";
}
