package com.petshop.bi.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BiMessage {
    private String type;
    private LocalDateTime timestamp;
    private Object data;
    private String targetUser;
    private String targetRole;
}
