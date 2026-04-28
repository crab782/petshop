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
public class MessageDTO {
    private Long id;
    private Long userId;
    private String title;
    private String content;
    private String type;
    private String channel;
    private String status;
    private Boolean isRead;
    private Integer priority;
    private Long templateId;
    private String templateVars;
    private String relatedType;
    private Long relatedId;
    private Integer retryCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
