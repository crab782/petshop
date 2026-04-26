package com.petshop.dto.pms;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class QueueInfoVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Integer appointmentId;
    private String queueNumber;
    private LocalDateTime expectedTime;
    private LocalDateTime actualStartTime;
    private LocalDateTime actualEndTime;
    private Integer waitDuration;
    private String status;
    private String customerName;
    private String petName;
    private String serviceItemName;
    private String technicianName;
}
