package com.petshop.dto.pms;

import lombok.Data;

import java.io.Serializable;

@Data
public class AppointmentReminderRequest implements Serializable {
    private static final long serialVersionUID = 1L;

    private String reminderType;
    private java.time.LocalDateTime reminderTime;
    private String reminderContent;
}
