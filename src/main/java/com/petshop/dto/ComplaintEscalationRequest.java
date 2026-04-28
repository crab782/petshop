package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ComplaintEscalationRequest {

    @NotNull(message = "投诉ID不能为空")
    private Long complaintId;

    @NotBlank(message = "升级原因不能为空")
    private String escalationReason;

    private String escalationDescription;

    private String escalationType;

    private Integer toHandlerId;

    private String toHandlerName;
}
