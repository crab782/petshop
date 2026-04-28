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
public class MessageSendRecordDTO {
    private Long id;
    private Long messageId;
    private String channel;
    private String status;
    private String receiver;
    private LocalDateTime sendTime;
    private LocalDateTime deliveredTime;
    private String errorMsg;
    private Integer retryCount;
    private Integer maxRetry;
    private LocalDateTime nextRetryTime;
    private String externalId;
    private String callbackData;
    private LocalDateTime createdAt;
}
