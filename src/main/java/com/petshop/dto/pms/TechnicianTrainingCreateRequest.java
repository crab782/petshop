package com.petshop.dto.pms;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class TechnicianTrainingCreateRequest {
    @NotNull(message = "技师 ID 不能为空")
    private Integer technicianId;

    @NotBlank(message = "培训类型不能为空")
    private String trainingType;

    @NotBlank(message = "培训名称不能为空")
    private String trainingName;

    private String trainingContent;
    private String trainer;

    @NotNull(message = "开始时间不能为空")
    private LocalDateTime startDate;

    @NotNull(message = "结束时间不能为空")
    private LocalDateTime endDate;

    @NotNull(message = "培训时长不能为空")
    private Integer duration;

    private String trainingResult;
    private Integer certificateObtained;
    private BigDecimal trainingCost;
}
