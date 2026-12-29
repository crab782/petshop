package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class OperationAttendanceClockRequest {
    
    @NotBlank(message = "打卡类型不能为空")
    private String type;
    
    private String location;
    
    private String remark;
}
