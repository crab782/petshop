package com.petshop.dto;

import lombok.Data;

@Data
public class OperationAttendanceClockRequest {
    
    private String type;
    
    private String location;
    
    private String remark;
}
