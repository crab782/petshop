package com.petshop.service.erp.warehouse;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.warehouse.ColdChainRecord;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 冷链温度监控 Service 接口
 */
public interface ColdChainService extends IService<ColdChainRecord> {

    /**
     * 记录温度
     *
     * @param record 温度记录
     * @return 操作结果
     */
    ApiResponse<String> recordTemperature(ColdChainRecord record);

    /**
     * 查询温度记录列表
     *
     * @param warehouseId 仓库 ID
     * @param startDate   开始日期
     * @param endDate     结束日期
     * @return 温度记录列表
     */
    ApiResponse<List<ColdChainRecord>> getTemperatureRecords(Integer warehouseId,
                                                              LocalDateTime startDate,
                                                              LocalDateTime endDate);

    /**
     * 查询温度异常记录
     *
     * @param warehouseId 仓库 ID
     * @param startDate   开始日期
     * @param endDate     结束日期
     * @return 异常记录列表
     */
    ApiResponse<List<ColdChainRecord>> getTemperatureAlerts(Integer warehouseId,
                                                             LocalDateTime startDate,
                                                             LocalDateTime endDate);
}
