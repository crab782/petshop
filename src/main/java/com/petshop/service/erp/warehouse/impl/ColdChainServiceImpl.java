package com.petshop.service.erp.warehouse.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.warehouse.ColdChainRecord;
import com.petshop.mapper.erp.warehouse.ColdChainRecordMapper;
import com.petshop.service.erp.warehouse.ColdChainService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 冷链温度监控 Service 实现类
 */
@Service
public class ColdChainServiceImpl extends ServiceImpl<ColdChainRecordMapper, ColdChainRecord> implements ColdChainService {

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> recordTemperature(ColdChainRecord record) {
        if (record == null) {
            return ApiResponse.error(400, "温度记录不能为空");
        }
        record.setRecordTime(LocalDateTime.now());
        this.save(record);
        return ApiResponse.success("温度记录成功");
    }

    @Override
    public ApiResponse<List<ColdChainRecord>> getTemperatureRecords(Integer warehouseId,
                                                                     LocalDateTime startDate,
                                                                     LocalDateTime endDate) {
        LambdaQueryWrapper<ColdChainRecord> wrapper = new LambdaQueryWrapper<>();
        if (warehouseId != null) {
            wrapper.eq(ColdChainRecord::getWarehouseId, warehouseId);
        }
        if (startDate != null && endDate != null) {
            wrapper.between(ColdChainRecord::getRecordTime, startDate, endDate);
        }
        wrapper.orderByDesc(ColdChainRecord::getRecordTime);
        List<ColdChainRecord> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<List<ColdChainRecord>> getTemperatureAlerts(Integer warehouseId,
                                                                    LocalDateTime startDate,
                                                                    LocalDateTime endDate) {
        LambdaQueryWrapper<ColdChainRecord> wrapper = new LambdaQueryWrapper<>();
        if (warehouseId != null) {
            wrapper.eq(ColdChainRecord::getWarehouseId, warehouseId);
        }
        if (startDate != null && endDate != null) {
            wrapper.between(ColdChainRecord::getRecordTime, startDate, endDate);
        }
        wrapper.eq(ColdChainRecord::getIsAlert, true);
        wrapper.orderByDesc(ColdChainRecord::getRecordTime);
        List<ColdChainRecord> list = this.list(wrapper);
        return ApiResponse.success(list);
    }
}
