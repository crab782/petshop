package com.petshop.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Webhook 事件数据
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class WebhookEventData {
    
    private String eventType;
    
    private Object eventData;
    
    private LocalDateTime timestamp;
}
