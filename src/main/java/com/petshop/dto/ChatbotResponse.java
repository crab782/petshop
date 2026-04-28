package com.petshop.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatbotResponse {

    private String response;

    private String intent;

    private Double confidence;

    private Boolean needEscalate;

    private String sessionId;

    private Object queryResult;

    private String suggestion;
}
