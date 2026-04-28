package com.petshop.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessagePreferenceDTO {
    private Long id;
    private Long userId;
    private String channels;
    private String types;
    private String quietModeStart;
    private String quietModeEnd;
    private Boolean emailEnabled;
    private Boolean smsEnabled;
    private Boolean inAppEnabled;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
