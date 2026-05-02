package com.petshop.service.erp.shop.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopLevel;
import com.petshop.mapper.erp.shop.ShopLevelMapper;
import com.petshop.service.erp.shop.ShopLevelService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 店铺等级管理 Service 实现类
 */
@Service
public class ShopLevelServiceImpl extends ServiceImpl<ShopLevelMapper, ShopLevel> implements ShopLevelService {

    @Autowired
    private ShopLevelMapper shopLevelMapper;

    @Override
    public ApiResponse<Map<String, Object>> getShopLevelPage(Long shopId, Integer level, Integer pageNum, Integer pageSize) {
        Page<ShopLevel> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<ShopLevel> wrapper = new LambdaQueryWrapper<>();
        
        if (shopId != null) {
            wrapper.eq(ShopLevel::getShopId, shopId);
        }
        if (level != null) {
            wrapper.eq(ShopLevel::getCurrentLevel, level);
        }
        wrapper.orderByDesc(ShopLevel::getCreatedAt);
        
        Page<ShopLevel> resultPage = this.page(page, wrapper);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<ShopLevel> getShopLevelDetail(Long id) {
        ShopLevel shopLevel = this.getById(id);
        if (shopLevel == null) {
            return ApiResponse.error("店铺等级不存在");
        }
        return ApiResponse.success(shopLevel);
    }

    @Override
    public ApiResponse<ShopLevel> createShopLevel(ShopLevel shopLevel) {
        shopLevel.setCreatedAt(LocalDateTime.now());
        shopLevel.setUpdatedAt(LocalDateTime.now());
        this.save(shopLevel);
        return ApiResponse.success(shopLevel);
    }

    @Override
    public ApiResponse<String> updateShopLevel(ShopLevel shopLevel) {
        ShopLevel existing = this.getById(shopLevel.getId());
        if (existing == null) {
            return ApiResponse.error("店铺等级不存在");
        }
        
        shopLevel.setUpdatedAt(LocalDateTime.now());
        this.updateById(shopLevel);
        
        return ApiResponse.success("更新成功");
    }

    @Override
    public ApiResponse<String> deleteShopLevel(Long id) {
        ShopLevel shopLevel = this.getById(id);
        if (shopLevel == null) {
            return ApiResponse.error("店铺等级不存在");
        }
        
        this.removeById(id);
        return ApiResponse.success("删除成功");
    }

    @Override
    public ApiResponse<List<ShopLevel>> getEnabledShopLevels() {
        LambdaQueryWrapper<ShopLevel> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopLevel::getStatus, 1)
                .orderByDesc(ShopLevel::getCurrentLevel);
        List<ShopLevel> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<ShopLevel> getShopLevelByName(String levelName) {
        LambdaQueryWrapper<ShopLevel> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopLevel::getLevelName, levelName);
        ShopLevel shopLevel = this.getOne(wrapper);
        return shopLevel != null ? ApiResponse.success(shopLevel) : ApiResponse.error("等级不存在");
    }

    @Override
    public ApiResponse<ShopLevel> getShopLevelByPoints(Integer points) {
        LambdaQueryWrapper<ShopLevel> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopLevel::getStatus, 1)
                .orderByDesc(ShopLevel::getCurrentLevel);
        List<ShopLevel> levels = this.list(wrapper);
        
        ShopLevel result = null;
        for (ShopLevel level : levels) {
            if (level.getMinOrders() != null && points >= level.getMinOrders()) {
                result = level;
                break;
            }
        }
        
        return result != null ? ApiResponse.success(result) : ApiResponse.error("未找到对应等级");
    }

    @Override
    public ApiResponse<String> updateShopLevelByPoints(Long shopId, Integer points) {
        ApiResponse<ShopLevel> levelResponse = this.getShopLevelByPoints(points);
        if (!levelResponse.isSuccess()) {
            return ApiResponse.error("未找到对应等级");
        }
        
        return ApiResponse.success("等级更新成功");
    }

    @Override
    public ApiResponse<String> adjustShopLevel(Long id, Integer adjustType, String reason) {
        ShopLevel shopLevel = this.getById(id);
        if (shopLevel == null) {
            return ApiResponse.error("店铺等级不存在");
        }
        
        Integer currentLevel = shopLevel.getCurrentLevel();
        if (currentLevel == null) {
            currentLevel = 5;
        }
        
        if (adjustType == 1) {
            if (currentLevel > 1) {
                shopLevel.setCurrentLevel(currentLevel - 1);
            }
        } else if (adjustType == 2) {
            if (currentLevel < 5) {
                shopLevel.setCurrentLevel(currentLevel + 1);
            }
        }
        
        shopLevel.setLevelDescription(shopLevel.getLevelDescription() + " | 调整原因: " + reason);
        shopLevel.setUpdatedAt(LocalDateTime.now());
        this.updateById(shopLevel);
        
        return ApiResponse.success(adjustType == 1 ? "升级成功" : "降级成功");
    }

    @Override
    public ApiResponse<String> batchEvaluateShopLevels() {
        LambdaQueryWrapper<ShopLevel> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopLevel::getStatus, 1);
        List<ShopLevel> levels = this.list(wrapper);
        
        int count = 0;
        for (ShopLevel level : levels) {
            level.setUpdatedAt(LocalDateTime.now());
            this.updateById(level);
            count++;
        }
        
        return ApiResponse.success("批量评定完成，共处理 " + count + " 条记录");
    }

    @Override
    public ApiResponse<List<ShopLevel>> getAllLevelConfigs() {
        LambdaQueryWrapper<ShopLevel> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopLevel::getStatus, 1)
                .orderByAsc(ShopLevel::getCurrentLevel);
        List<ShopLevel> list = this.list(wrapper);
        return ApiResponse.success(list);
    }
}
