package com.petshop.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageStatsDTO {
    private long totalMessages;
    private long unreadCount;
    private long readCount;
    private long sentCount;
    private long failedCount;
    private List<TypeStats> typeStats;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TypeStats {
        private String type;
        private long count;
    }
}
