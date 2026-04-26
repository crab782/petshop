package com.petshop.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ServiceExceptionHandleRequest {
    private String handlePlan;
    private String handleProcess;
    private String handleResult;
    private Integer handlerId;
}
