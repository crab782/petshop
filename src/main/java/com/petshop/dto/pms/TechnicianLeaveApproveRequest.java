package com.petshop.dto.pms;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class TechnicianLeaveApproveRequest {
    @NotBlank(message = "审批状态不能为空")
    private String approveStatus;

    private String remarks;
}
