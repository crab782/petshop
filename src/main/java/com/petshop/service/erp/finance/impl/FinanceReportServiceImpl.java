package com.petshop.service.erp.finance.impl;

import com.petshop.service.erp.finance.FinanceReportService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.FinanceReport;
import java.time.LocalDateTime;
import java.util.Map;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class FinanceReportServiceImpl extends ServiceImpl<BaseMapper<FinanceReport>, FinanceReport> implements FinanceReportService {

    public FinanceReportServiceImpl() { super(); }

    @Override
    public ApiResponse<FinanceReport> generateReport(Integer merchantId, String type,
                                               LocalDateTime startDate, LocalDateTime endDate) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Map<String, Object>> getReportList(Integer merchantId, String type) {
        return ApiResponse.success(null);
    }

}