package com.petshop.service.erp.shop.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopViolation;
import com.petshop.mapper.erp.shop.ShopViolationMapper;
import com.petshop.service.erp.shop.ShopViolationService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 店铺违规管理 Service 实现类
 */
@Service
public class ShopViolationServiceImpl extends ServiceImpl<ShopViolationMapper, ShopViolation> implements ShopViolationService {

    @Autowired
    private ShopViolationMapper shopViolationMapper;

    @Override
    public ApiResponse<Map<String, Object>> getShopViolationPage(Long shopId, Integer violationType, Integer status, Integer pageNum, Integer pageSize) {
        Page<ShopViolation> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<ShopViolation> wrapper = new LambdaQueryWrapper<>();
        
        if (shopId != null) {
            wrapper.eq(ShopViolation::getShopId, shopId);
        }
        if (violationType != null) {
            wrapper.eq(ShopViolation::getViolationType, violationType);
        }
        if (status != null) {
            wrapper.eq(ShopViolation::getStatus, status);
        }
        wrapper.orderByDesc(ShopViolation::getCreatedAt);
        
        Page<ShopViolation> resultPage = this.page(page, wrapper);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<ShopViolation> getShopViolationDetail(Long id) {
        ShopViolation shopViolation = this.getById(id);
        if (shopViolation == null) {
            return ApiResponse.error("店铺违规记录不存在");
        }
        return ApiResponse.success(shopViolation);
    }

    @Override
    public ApiResponse<ShopViolation> createShopViolation(ShopViolation shopViolation) {
        shopViolation.setCreatedAt(LocalDateTime.now());
        shopViolation.setUpdatedAt(LocalDateTime.now());
        this.save(shopViolation);
        return ApiResponse.success(shopViolation);
    }

    @Override
    public ApiResponse<ShopViolation> updateShopViolation(ShopViolation shopViolation) {
        shopViolation.setUpdatedAt(LocalDateTime.now());
        this.updateById(shopViolation);
        return ApiResponse.success(shopViolation);
    }

    @Override
    public ApiResponse<String> deleteShopViolation(Long id) {
        this.removeById(id);
        return ApiResponse.success("删除成功");
    }

    @Override
    public ApiResponse<String> processViolation(Long id, Integer penaltyType, Double penaltyAmount, String description) {
        ShopViolation shopViolation = this.getById(id);
        if (shopViolation == null) {
            return ApiResponse.error("店铺违规记录不存在");
        }
        
        shopViolation.setPenaltyStatus(1);
        shopViolation.setPenaltyType(penaltyType);
        if (penaltyAmount != null) {
            shopViolation.setPenaltyAmount(java.math.BigDecimal.valueOf(penaltyAmount));
        }
        shopViolation.setPenaltyReason(description);
        shopViolation.setPenaltyTime(LocalDateTime.now());
        shopViolation.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(shopViolation);
        
        return ApiResponse.success("处理成功");
    }

    @Override
    public ApiResponse<String> processAppeal(Long id, Boolean approved, String opinion) {
        ShopViolation shopViolation = this.getById(id);
        if (shopViolation == null) {
            return ApiResponse.error("店铺违规记录不存在");
        }
        
        shopViolation.setAppealStatus(approved ? 2 : 3);
        shopViolation.setAppealContent(opinion);
        shopViolation.setAppealTime(LocalDateTime.now());
        shopViolation.setPenaltyStatus(approved ? 3 : 2);
        shopViolation.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(shopViolation);
        
        return ApiResponse.success(approved ? "申诉通过" : "申诉驳回");
    }

    @Override
    public ApiResponse<List<ShopViolation>> getShopViolationHistory(Long shopId) {
        LambdaQueryWrapper<ShopViolation> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopViolation::getShopId, shopId)
                .orderByDesc(ShopViolation::getCreatedAt);
        List<ShopViolation> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<Map<String, Object>> getViolationStatistics(Long shopId) {
        Map<String, Object> statistics = new HashMap<>();
        
        LambdaQueryWrapper<ShopViolation> wrapper = new LambdaQueryWrapper<>();
        if (shopId != null) {
            wrapper.eq(ShopViolation::getShopId, shopId);
        }
        List<ShopViolation> list = this.list(wrapper);
        
        statistics.put("totalCount", list.size());
        
        Map<Integer, Long> typeCount = new HashMap<>();
        Map<Integer, Long> statusCount = new HashMap<>();
        for (ShopViolation violation : list) {
            if (violation.getViolationType() != null) {
                typeCount.merge(violation.getViolationType(), 1L, Long::sum);
            }
            if (violation.getStatus() != null) {
                statusCount.merge(violation.getStatus(), 1L, Long::sum);
            }
        }
        statistics.put("typeCount", typeCount);
        statistics.put("statusCount", statusCount);
        
        return ApiResponse.success(statistics);
    }

    @Override
    public ApiResponse<String> cancelViolation(Long id, String reason) {
        ShopViolation shopViolation = this.getById(id);
        if (shopViolation == null) {
            return ApiResponse.error("店铺违规记录不存在");
        }
        
        shopViolation.setStatus(4);
        shopViolation.setAppealContent(reason);
        shopViolation.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(shopViolation);
        
        return ApiResponse.success("撤销成功");
    }
}
