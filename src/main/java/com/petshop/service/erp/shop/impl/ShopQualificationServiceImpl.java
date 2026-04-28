package com.petshop.service.erp.shop.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopQualification;
import com.petshop.mapper.erp.shop.ShopQualificationMapper;
import com.petshop.service.erp.shop.ShopQualificationService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 店铺资质管理 Service 实现类
 */
@Service
public class ShopQualificationServiceImpl extends ServiceImpl<ShopQualificationMapper, ShopQualification> implements ShopQualificationService {

    @Autowired
    private ShopQualificationMapper shopQualificationMapper;

    @Override
    public ApiResponse<Map<String, Object>> getShopQualificationPage(Long shopId, Integer qualificationType, Integer status, Integer pageNum, Integer pageSize) {
        Page<ShopQualification> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<ShopQualification> wrapper = new LambdaQueryWrapper<>();
        
        if (shopId != null) {
            wrapper.eq(ShopQualification::getShopId, shopId);
        }
        if (qualificationType != null) {
            wrapper.eq(ShopQualification::getQualificationType, qualificationType);
        }
        if (status != null) {
            wrapper.eq(ShopQualification::getStatus, status);
        }
        wrapper.orderByDesc(ShopQualification::getCreatedAt);
        
        Page<ShopQualification> resultPage = this.page(page, wrapper);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<ShopQualification> getShopQualificationDetail(Long id) {
        ShopQualification shopQualification = this.getById(id);
        if (shopQualification == null) {
            return ApiResponse.error("店铺资质记录不存在");
        }
        return ApiResponse.success(shopQualification);
    }

    @Override
    public ApiResponse<ShopQualification> createShopQualification(ShopQualification shopQualification) {
        shopQualification.setCreatedAt(LocalDateTime.now());
        shopQualification.setUpdatedAt(LocalDateTime.now());
        this.save(shopQualification);
        return ApiResponse.success(shopQualification);
    }

    @Override
    public ApiResponse<String> updateShopQualification(ShopQualification shopQualification) {
        ShopQualification existing = this.getById(shopQualification.getId());
        if (existing == null) {
            return ApiResponse.error("店铺资质记录不存在");
        }
        
        shopQualification.setUpdatedAt(LocalDateTime.now());
        this.updateById(shopQualification);
        
        return ApiResponse.success("更新成功");
    }

    @Override
    public ApiResponse<String> deleteShopQualification(Long id) {
        ShopQualification shopQualification = this.getById(id);
        if (shopQualification == null) {
            return ApiResponse.error("店铺资质记录不存在");
        }
        
        this.removeById(id);
        return ApiResponse.success("删除成功");
    }

    @Override
    public ApiResponse<List<ShopQualification>> getShopQualifications(Long shopId) {
        LambdaQueryWrapper<ShopQualification> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopQualification::getShopId, shopId)
                .orderByDesc(ShopQualification::getCreatedAt);
        List<ShopQualification> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<String> auditQualification(Long id, Boolean approved, String reason) {
        ShopQualification shopQualification = this.getById(id);
        if (shopQualification == null) {
            return ApiResponse.error("店铺资质记录不存在");
        }
        
        shopQualification.setStatus(approved ? 1 : 0);
        shopQualification.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(shopQualification);
        
        return ApiResponse.success(approved ? "审核通过" : "审核驳回");
    }

    @Override
    public ApiResponse<List<ShopQualification>> getExpiringQualifications(Integer days) {
        LocalDateTime expiryDate = LocalDateTime.now().plusDays(days);
        LambdaQueryWrapper<ShopQualification> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopQualification::getStatus, 1)
                .le(ShopQualification::getValidTo, expiryDate)
                .orderByAsc(ShopQualification::getValidTo);
        List<ShopQualification> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<Map<String, String>> uploadQualificationImage(MultipartFile file) {
        // TODO: 实现文件上传逻辑
        Map<String, String> result = new HashMap<>();
        result.put("url", "/uploads/" + file.getOriginalFilename());
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<String> batchDelete(List<Long> ids) {
        this.removeByIds(ids);
        return ApiResponse.success("批量删除成功");
    }

    @Override
    public ApiResponse<Map<String, Object>> getStatistics(Long shopId) {
        Map<String, Object> stats = new HashMap<>();
        LambdaQueryWrapper<ShopQualification> wrapper = new LambdaQueryWrapper<>();
        if (shopId != null) {
            wrapper.eq(ShopQualification::getShopId, shopId);
        }
        long total = this.count(wrapper);
        stats.put("total", total);
        
        wrapper.eq(ShopQualification::getStatus, 1);
        long valid = this.count(wrapper);
        stats.put("valid", valid);
        
        wrapper.clear();
        if (shopId != null) {
            wrapper.eq(ShopQualification::getShopId, shopId);
        }
        wrapper.eq(ShopQualification::getStatus, 0);
        long pending = this.count(wrapper);
        stats.put("pending", pending);
        
        return ApiResponse.success(stats);
    }

    @Override
    public ApiResponse<List<ShopQualification>> getExpiredQualifications() {
        LambdaQueryWrapper<ShopQualification> wrapper = new LambdaQueryWrapper<>();
        wrapper.lt(ShopQualification::getValidTo, LocalDateTime.now())
                .orderByAsc(ShopQualification::getValidTo);
        List<ShopQualification> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<String> updateStatus(Long id, Integer status) {
        ShopQualification shopQualification = this.getById(id);
        if (shopQualification == null) {
            return ApiResponse.error("店铺资质记录不存在");
        }
        shopQualification.setStatus(status);
        shopQualification.setUpdatedAt(LocalDateTime.now());
        this.updateById(shopQualification);
        return ApiResponse.success("状态更新成功");
    }

    @Override
    public ApiResponse<List<ShopQualification>> getPendingQualifications() {
        LambdaQueryWrapper<ShopQualification> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopQualification::getStatus, 0)
                .orderByDesc(ShopQualification::getCreatedAt);
        List<ShopQualification> list = this.list(wrapper);
        return ApiResponse.success(list);
    }
}
