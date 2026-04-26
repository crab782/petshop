package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 冷链监控管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ColdChainMonitorResponse {
    
    /**
     * 监控记录 ID
     */
    private Integer id;
    
    /**
     * 订单 ID
     */
    private Integer orderId;
    
    /**
     * 订单号
     */
    private String orderNo;
    
    /**
     * 订单类型：1-商品订单，2-采购订单
     */
    private Integer orderType;
    
    /**
     * 订单类型名称
     */
    private String orderTypeName;
    
    /**
     * 温度记录（JSON 格式）
     */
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
     * 标准温度范围
     */
    private String standardTempRange;
    
    /**
     * 温度异常次数
     */
    private Integer abnormalCount;
    
    /**
     * 监控状态：0-监控中，1-正常完成，2-异常完成
     */
    private Integer monitorStatus;
    
    /**
     * 监控状态名称
     */
    private String monitorStatusName;
    
    /**
     * 异常描述
     */
    private String abnormalDescription;
    
    /**
     * 处理意见
     */
    private String handleOpinion;
    
    /**
     * 处理人 ID
     */
    private Integer handlerId;
    
    /**
     * 处理人姓名
     */
    private String handlerName;
    
    /**
     * 处理时间
     */
    private LocalDateTime handleTime;
    
    /**
     * 开始监控时间
     */
    private LocalDateTime startTime;
    
    /**
     * 结束监控时间
     */
    private LocalDateTime endTime;
    
    /**
     * 创建时间
     */
    private LocalDateTime createTime;
    
    /**
     * 更新时间
     */
    private LocalDateTime updateTime;
}
