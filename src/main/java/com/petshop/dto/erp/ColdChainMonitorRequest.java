package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 冷链监控管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ColdChainMonitorRequest {
    
    /**
     * 监控记录 ID
     */
    private Integer id;
    
    /**
     * 订单 ID
     */
    @NotNull(message = "订单 ID 不能为空")
    private Integer orderId;
    
    /**
     * 订单类型：1-商品订单，2-采购订单
     */
    @NotNull(message = "订单类型不能为空")
    private Integer orderType;
    
    /**
     * 温度记录（JSON 格式：[{time: "2024-01-01 10:00", temp: 5.5}, ...]）
     */
    @Size(max = 5000, message = "温度记录长度不能超过 5000 字符")
    private String temperatureRecords;
    
    /**
     * 最低温度
     */
    private Double minTemperature;
    
    /**
     * 最高温度
     */
    private Double maxTemperature;
    
    /**
     * 平均温度
     */
    private Double avgTemperature;
    
    /**
     * 温度异常次数
     */
    private Integer abnormalCount;
    
    /**
     * 监控状态：0-监控中，1-正常完成，2-异常完成
     */
    private Integer monitorStatus;
    
    /**
     * 异常描述
     */
    @Size(max = 1000, message = "异常描述长度不能超过 1000 字符")
    private String abnormalDescription;
    
    /**
     * 处理意见
     */
    @Size(max = 500, message = "处理意见长度不能超过 500 字符")
    private String handleOpinion;
}
