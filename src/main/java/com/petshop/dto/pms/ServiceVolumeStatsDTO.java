package com.petshop.dto.pms;

import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
public class ServiceVolumeStatsDTO {
    private Integer totalVolume;
    private Integer completedVolume;
    private Integer cancelledVolume;
    private Double completionRate;
    private List<ServiceVolumeItemDTO> serviceBreakdown;
    private List<TechnicianVolumeItemDTO> technicianBreakdown;
    private Map<String, Integer> dailyVolume;
    private Map<String, Integer> weeklyVolume;
    private Map<String, Integer> monthlyVolume;
    
    @Data
    public static class ServiceVolumeItemDTO {
        private Integer serviceId;
        private String serviceName;
        private Integer volume;
        private Double percentage;
    }
    
    @Data
    public static class TechnicianVolumeItemDTO {
        private Integer technicianId;
        private String technicianName;
        private Integer volume;
        private Double percentage;
    }
}
