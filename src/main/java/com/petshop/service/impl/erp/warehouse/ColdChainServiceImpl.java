package com.petshop.service.impl.erp.warehouse;

import com.petshop.entity.erp.warehouse.ColdChainRecord;
import com.petshop.service.impl.erp.warehouse.ColdChainServiceImpl;


import com.petshop.service.erp.warehouse.ColdChainService;


import com.petshop.dto.ApiResponse;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ColdChainServiceImpl implements ColdChainService {

    @Override
    public ApiResponse<String> recordTemperature(ColdChainRecord record) {
        return null;
    }

    @Override
    public ApiResponse<List<ColdChainRecord>> getTemperatureRecords(Integer warehouseId, LocalDateTime startDate, LocalDateTime endDate) {
        return List.of();
    }

    @Override
    public ApiResponse<List<ColdChainRecord>> getTemperatureAlerts(Integer warehouseId, LocalDateTime startDate, LocalDateTime endDate) {
        return List.of();
    }
}
