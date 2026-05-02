package com.petshop.service.erp.finance.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.PlatformRevenue;
import com.petshop.entity.erp.finance.FinanceRevenue;
import com.petshop.mapper.erp.finance.PlatformRevenueMapper;
import com.petshop.service.erp.finance.PlatformRevenueService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 平台营收管理 Service 实现类
 */
@Service
public class PlatformRevenueServiceImpl extends ServiceImpl<PlatformRevenueMapper, PlatformRevenue> implements PlatformRevenueService {

    @Autowired
    private PlatformRevenueMapper platformRevenueMapper;

    @Override
    public ApiResponse<Map<String, Object>> getPlatformRevenuePage(LocalDate startDate, LocalDate endDate, Integer revenueType, Integer pageNum, Integer pageSize) {
        Page<PlatformRevenue> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<PlatformRevenue> wrapper = new LambdaQueryWrapper<>();
        
        if (startDate != null) {
            wrapper.ge(PlatformRevenue::getRevenueDate, startDate.atStartOfDay());
        }
        if (endDate != null) {
            wrapper.le(PlatformRevenue::getRevenueDate, endDate.atTime(23, 59, 59));
        }
        if (revenueType != null) {
            wrapper.eq(PlatformRevenue::getRevenueType, revenueType);
        }
        wrapper.orderByDesc(PlatformRevenue::getRevenueDate);
        
        Page<PlatformRevenue> resultPage = this.page(page, wrapper);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<PlatformRevenue> getPlatformRevenueDetail(Long id) {
        PlatformRevenue platformRevenue = this.getById(id);
        if (platformRevenue == null) {
            return ApiResponse.error("平台营收记录不存在");
        }
        return ApiResponse.success(platformRevenue);
    }

    @Override
    public ApiResponse<PlatformRevenue> createPlatformRevenue(PlatformRevenue platformRevenue) {
        platformRevenue.setCreatedAt(LocalDateTime.now());
        this.save(platformRevenue);
        return ApiResponse.success(platformRevenue);
    }

    @Override
    public ApiResponse<Double> getTotalRevenue(LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<PlatformRevenue> wrapper = new LambdaQueryWrapper<>();
        if (startDate != null) {
            wrapper.ge(PlatformRevenue::getRevenueDate, startDate.atStartOfDay());
        }
        if (endDate != null) {
            wrapper.le(PlatformRevenue::getRevenueDate, endDate.atTime(23, 59, 59));
        }
        
        List<PlatformRevenue> list = this.list(wrapper);
        double total = list.stream()
                .mapToDouble(r -> r.getCommissionAmount() != null ? r.getCommissionAmount().doubleValue() : 0.0)
                .sum();
        
        return ApiResponse.success(Math.round(total * 100.0) / 100.0);
    }

    @Override
    public ApiResponse<Map<String, Double>> getRevenueByType(LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<PlatformRevenue> wrapper = new LambdaQueryWrapper<>();
        if (startDate != null) {
            wrapper.ge(PlatformRevenue::getRevenueDate, startDate.atStartOfDay());
        }
        if (endDate != null) {
            wrapper.le(PlatformRevenue::getRevenueDate, endDate.atTime(23, 59, 59));
        }
        
        List<PlatformRevenue> list = this.list(wrapper);
        Map<Integer, Double> typeMap = new HashMap<>();
        
        for (PlatformRevenue revenue : list) {
            typeMap.merge(revenue.getRevenueType(), 
                revenue.getCommissionAmount() != null ? revenue.getCommissionAmount().doubleValue() : 0.0, 
                Double::sum);
        }
        
        Map<String, Double> result = new HashMap<>();
        typeMap.forEach((type, amount) -> 
            result.put("type_" + type, Math.round(amount * 100.0) / 100.0)
        );
        
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<List<Map<String, Object>>> getDailyRevenue(LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<PlatformRevenue> wrapper = new LambdaQueryWrapper<>();
        if (startDate != null) {
            wrapper.ge(PlatformRevenue::getRevenueDate, startDate.atStartOfDay());
        }
        if (endDate != null) {
            wrapper.le(PlatformRevenue::getRevenueDate, endDate.atTime(23, 59, 59));
        }
        
        List<PlatformRevenue> list = this.list(wrapper);
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        
        Map<String, Double> dailyMap = list.stream()
                .collect(Collectors.groupingBy(
                        r -> r.getRevenueDate().toLocalDate().format(formatter),
                        Collectors.summingDouble(r -> r.getCommissionAmount() != null ? r.getCommissionAmount().doubleValue() : 0.0)
                ));
        
        List<Map<String, Object>> result = new ArrayList<>();
        dailyMap.forEach((date, amount) -> {
            Map<String, Object> item = new HashMap<>();
            item.put("date", date);
            item.put("amount", Math.round(amount * 100.0) / 100.0);
            result.add(item);
        });
        
        result.sort(Comparator.comparing(item -> item.get("date").toString()));
        
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<List<Map<String, Object>>> getMonthlyRevenue(Integer year) {
        LocalDate startDate = LocalDate.of(year, 1, 1);
        LocalDate endDate = LocalDate.of(year, 12, 31);
        
        LambdaQueryWrapper<PlatformRevenue> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(PlatformRevenue::getRevenueDate, startDate.atStartOfDay())
                .le(PlatformRevenue::getRevenueDate, endDate.atTime(23, 59, 59));
        
        List<PlatformRevenue> list = this.list(wrapper);
        
        Map<Integer, Double> monthlyMap = new HashMap<>();
        for (int i = 1; i <= 12; i++) {
            monthlyMap.put(i, 0.0);
        }
        
        for (PlatformRevenue revenue : list) {
            int month = revenue.getRevenueDate().getMonthValue();
            double amount = revenue.getCommissionAmount() != null ? revenue.getCommissionAmount().doubleValue() : 0.0;
            monthlyMap.merge(month, amount, Double::sum);
        }
        
        List<Map<String, Object>> result = new ArrayList<>();
        for (int i = 1; i <= 12; i++) {
            Map<String, Object> item = new HashMap<>();
            item.put("month", i);
            item.put("amount", Math.round(monthlyMap.get(i) * 100.0) / 100.0);
            result.add(item);
        }
        
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<List<Map<String, Object>>> getRevenueTrend(Integer days) {
        LocalDate startDate = LocalDate.now().minusDays(days);
        LocalDate endDate = LocalDate.now();
        
        return getDailyRevenue(startDate, endDate);
    }

    @Override
    public ApiResponse<Double> getCommissionRevenue(LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<PlatformRevenue> wrapper = new LambdaQueryWrapper<>();
        if (startDate != null) {
            wrapper.ge(PlatformRevenue::getRevenueDate, startDate.atStartOfDay());
        }
        if (endDate != null) {
            wrapper.le(PlatformRevenue::getRevenueDate, endDate.atTime(23, 59, 59));
        }
        wrapper.eq(PlatformRevenue::getRevenueType, 1);
        
        List<PlatformRevenue> list = this.list(wrapper);
        double total = list.stream()
                .mapToDouble(r -> r.getCommissionAmount() != null ? r.getCommissionAmount().doubleValue() : 0.0)
                .sum();
        
        return ApiResponse.success(Math.round(total * 100.0) / 100.0);
    }
}
