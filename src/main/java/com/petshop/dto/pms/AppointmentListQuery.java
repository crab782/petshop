package com.petshop.dto.pms;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDate;

@Data
public class AppointmentListQuery implements Serializable {
    private static final long serialVersionUID = 1L;

    private Integer page = 1;
    private Integer pageSize = 10;

    private String status;
    private String source;
    private Integer technicianId;
    private Integer serviceItemId;
    private Integer userId;
    private String keyword;

    private LocalDate startDate;
    private LocalDate endDate;

    private String sortBy = "appointment_time";
    private String sortDir = "asc";
}
