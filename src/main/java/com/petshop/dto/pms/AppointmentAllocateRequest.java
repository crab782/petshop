package com.petshop.dto.pms;

import lombok.Data;

import java.io.Serializable;

@Data
public class AppointmentAllocateRequest implements Serializable {
    private static final long serialVersionUID = 1L;

    private Integer technicianId;
    private String internalNotes;
}
