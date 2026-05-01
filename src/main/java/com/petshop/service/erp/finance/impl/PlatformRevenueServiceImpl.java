package com.petshop.service.erp.finance.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.FinanceRevenue;
import com.petshop.mapper.erp.finance.FinanceRevenueMapper;
import com.petshop.service.erp.finance.PlatformRevenueService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 平台营收管理 Service 实现类
 */
@Service
public class PlatformRevenueServiceImpl extends ServiceImpl<FinanceRevenueMapper, FinanceRevenue> implements PlatformRevenueService {

    @Override
    public ApiResponse<Map<String, Object>> getPlatformRevenuePage(LocalDate startDate, LocalDate endDate, Integer revenueType, Integer pageNum, Integer pageSize) {
        Page<FinanceRevenue> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<FinanceRevenue> wrapper = new LambdaQueryWrapper<>();
        
        if (startDate != null) {
            wrapper.ge(FinanceRevenue::getRevenueDate, startDate.atStartOfDay());
        }
        if (endDate != null) {
            wrapper.le(FinanceRevenue::getRevenueDate, endDate.atTime(23, 59, 59));
        }
        if (revenueType != null) {
            wrapper.eq(FinanceRevenue::getRevenueType, String.valueOf(revenueType));
        }
        wrapper.orderByDesc(FinanceRevenue::getRevenueDate);
        
        Page<FinanceRevenue> resultPage = this.page(page, wrapper);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<FinanceRevenue> getPlatformRevenueDetail(Long id) {
        FinanceRevenue financeRevenue = this.getById(id);
        if (financeRevenue == null) {
            return ApiResponse.error("平台营收记录不存在");
        }
        return ApiResponse.success(financeRevenue);
    }

    @Override
    public ApiResponse<FinanceRevenue> createPlatformRevenue(FinanceRevenue financeRevenue) {
        financeRevenue.setCreatedAt(LocalDateTime.now());
        this.save(financeRevenue);
        return ApiResponse.success(financeRevenue);
    }

    @Override
    public ApiResponse<Double> getTotalRevenue(LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<FinanceRevenue> wrapper = new LambdaQueryWrapper<>();
        if (startDate != null) {
            wrapper.ge(FinanceRevenue::getRevenueDate, startDate.atStartOfDay());
        }
        if (endDate != null) {
            wrapper.le(FinanceRevenue::getRevenueDate, endDate.atTime(23, 59, 59));
        }
        
        List<FinanceRevenue> list = this.list(wrapper);
        double total = list.stream()
                .mapToDouble(r -> r.getAmount() != null ? r.getAmount().doubleValue() : 0.0)
                .sum();
        
        return ApiResponse.success(Math.round(total * 100.0) / 100.0);
    }

    @Override
    public ApiResponse<Map<String, Double>> getRevenueByType(LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<FinanceRevenue> wrapper = new LambdaQueryWrapper<>();
        if (startDate != null) {
            wrapper.ge(FinanceRevenue::getRevenueDate, startDate.atStartOfDay());
        }
        if (endDate != null) {
            wrapper.le(FinanceRevenue::getRevenueDate, endDate.atTime(23, 59, 59));
        }
        
        List<FinanceRevenue> list = this.list(wrapper);
        Map<String, Double> typeMap = new HashMap<>();
        
        for (FinanceRevenue revenue : list) {
            double amount = revenue.getAmount() != null ? revenue.getAmount().doubleValue() : 0.0;
            typeMap.merge(revenue.getRevenueType(), amount, Double::sum);
        }
        
        Map<String, Double> result = new HashMap<>();
        typeMap.forEach((type, amount) -> 
            result.put("type_" + type, Math.round(amount * 100.0) / 100.0)
        );
        
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<List<Map<String, Object>>> getDailyRevenue(LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<FinanceRevenue> wrapper = new LambdaQueryWrapper<>();
        if (startDate != null) {
            wrapper.ge(FinanceRevenue::getRevenueDate, startDate.atStartOfDay());
        }
        if (endDate != null) {
            wrapper.le(FinanceRevenue::getRevenueDate, endDate.atTime(23, 59, 59));
        }
        
        List<FinanceRevenue> list = this.list(wrapper);
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        
        Map<String, Double> dailyMap = list.stream()
                .collect(Collectors.groupingBy(
                        r -> r.getRevenueDate().format(formatter),
                        Collectors.summingDouble(r -> r.getAmount() != null ? r.getAmount().doubleValue() : 0.0)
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
        
        LambdaQueryWrapper<FinanceRevenue> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(FinanceRevenue::getRevenueDate, startDate.atStartOfDay())
                .le(FinanceRevenue::getRevenueDate, endDate.atTime(23, 59, 59));
        
        List<FinanceRevenue> list = this.list(wrapper);
        
        Map<Integer, Double> monthlyMap = new HashMap<>();
        for (int i = 1; i <= 12; i++) {
            monthlyMap.put(i, 0.0);
        }
        
        for (FinanceRevenue revenue : list) {
            int month = revenue.getRevenueDate().getMonthValue();
            double amount = revenue.getAmount() != null ? revenue.getAmount().doubleValue() : 0.0;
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
        LambdaQueryWrapper<FinanceRevenue> wrapper = new LambdaQueryWrapper<>();
        if (startDate != null) {
            wrapper.ge(FinanceRevenue::getRevenueDate, startDate.atStartOfDay());
        }
        if (endDate != null) {
            wrapper.le(FinanceRevenue::getRevenueDate, endDate.atTime(23, 59, 59));
        }
        wrapper.eq(FinanceRevenue::getRevenueType, "1");
        
        List<FinanceRevenue> list = this.list(wrapper);
        double total = list.stream()
                .mapToDouble(r -> r.getAmount() != null ? r.getAmount().doubleValue() : 0.0)
                .sum();
        
        return ApiResponse.success(Math.round(total * 100.0) / 100.0);
    }
}
