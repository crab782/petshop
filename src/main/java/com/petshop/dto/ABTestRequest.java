package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Schema(description = "A/B测试创建请求")
public class ABTestRequest {

    @Schema(description = "实验名称", required = true)
    private String name;

    @Schema(description = "实验描述")
    private String description;

    @Schema(description = "实验标识键", required = true)
    private String experimentKey;

    @Schema(description = "流量分配比例(0-100)", required = true)
    private Integer trafficAllocation;

    @Schema(description = "开始时间")
    private LocalDateTime startTime;

    @Schema(description = "结束时间")
    private LocalDateTime endTime;

    @Schema(description = "创建者ID")
    private Integer creatorId;

    @Schema(description = "实验分组列表", required = true)
    private List<ABTestGroupRequest> groups;

    @Data
    @Schema(description = "A/B测试分组请求")
    public static class ABTestGroupRequest {
        
        @Schema(description = "分组名称", required = true)
        private String name;

        @Schema(description = "分组描述")
        private String description;

        @Schema(description = "流量权重(百分比)", required = true)
        private Integer trafficWeight;

        @Schema(description = "分组配置(JSON格式)")
        private String config;
    }
}
