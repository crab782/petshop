package com.petshop.service.erp.inventory.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.InventoryCheck;
import com.petshop.mapper.erp.inventory.InventoryCheckMapper;
import com.petshop.service.erp.inventory.InventoryCheckService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 库存盘点 Service 实现类
 */
@Service
public class InventoryCheckServiceImpl extends ServiceImpl<InventoryCheckMapper, InventoryCheck> implements InventoryCheckService {

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Integer> createCheckTask(Integer merchantId, String checkType, String scope, String remark) {
        if (merchantId == null || checkType == null) {
            return ApiResponse.error(400, "商家 ID 和盘点类型不能为空");
        }

        InventoryCheck check = new InventoryCheck();
        check.setMerchantId(merchantId);
        check.setCheckType(checkType);
        check.setScope(scope);
        check.setRemark(remark);
        check.setStatus("pending");
        check.setCreatedAt(LocalDateTime.now());

        this.save(check);
        return ApiResponse.success(check.getId());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> executeCheck(Integer checkId, Integer actualCount, String remark) {
        if (checkId == null || actualCount == null) {
            return ApiResponse.error(400, "参数不能为空");
        }

        InventoryCheck check = this.getById(checkId);
        if (check == null) {
            return ApiResponse.error(404, "盘点任务不存在");
        }

        check.setActualCount(actualCount);
        check.setRemark(remark);
        check.setCheckTime(LocalDateTime.now());
        check.setCheckerId(1);

        this.updateById(check);
        return ApiResponse.success("盘点执行成功");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> completeCheck(Integer checkId) {
        InventoryCheck check = this.getById(checkId);
        if (check == null) {
            return ApiResponse.error(404, "盘点任务不存在");
        }

        check.setStatus("completed");
        check.setCompletedTime(LocalDateTime.now());
        this.updateById(check);

        return ApiResponse.success("盘点完成");
    }

    @Override
    public ApiResponse<String> cancelCheck(Integer checkId, String reason) {
        InventoryCheck check = this.getById(checkId);
        if (check == null) {
            return ApiResponse.error(404, "盘点任务不存在");
        }

        check.setStatus("cancelled");
        check.setCancelReason(reason);
        check.setCancelledTime(LocalDateTime.now());
        this.updateById(check);

        return ApiResponse.success("盘点已取消");
    }

    @Override
    public ApiResponse<Map<String, Object>> getCheckPage(Integer merchantId, String status,
                                                          LocalDateTime startDate, LocalDateTime endDate,
                                                          Integer pageNum, Integer pageSize) {
        if (pageNum == null || pageNum < 1) pageNum = 1;
        if (pageSize == null || pageSize < 1) pageSize = 10;

        Page<InventoryCheck> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<InventoryCheck> wrapper = new LambdaQueryWrapper<>();

        if (merchantId != null) {
            wrapper.eq(InventoryCheck::getMerchantId, merchantId);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(InventoryCheck::getStatus, status);
        }
        if (startDate != null && endDate != null) {
            wrapper.between(InventoryCheck::getCreatedAt, startDate, endDate);
        }

        wrapper.orderByDesc(InventoryCheck::getCreatedAt);

        Page<InventoryCheck> resultPage = this.page(page, wrapper);

        Map<String, Object> data = new HashMap<>();
        data.put("list", resultPage.getRecords());
        data.put("total", resultPage.getTotal());
        data.put("pageNum", pageNum);
        data.put("pageSize", pageSize);

        return ApiResponse.success(data);
    }

    @Override
    public ApiResponse<InventoryCheck> getCheckDetail(Integer checkId) {
        if (checkId == null) {
            return ApiResponse.error(400, "盘点任务 ID 不能为空");
        }
        InventoryCheck check = this.getById(checkId);
        if (check == null) {
            return ApiResponse.error(404, "盘点任务不存在");
        }
        return ApiResponse.success(check);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> processInventoryDifference(Integer checkId) {
        InventoryCheck check = this.getById(checkId);
        if (check == null) {
            return ApiResponse.error(404, "盘点任务不存在");
        }

        if (check.getActualCount() == null || check.getBookCount() == null) {
            return ApiResponse.error(400, "实际数量和账面数量不能为空");
        }

        int difference = check.getActualCount() - check.getBookCount();
        check.setDifference(difference);
        
        if (difference > 0) {
            check.setDifferenceType("overage");
        } else if (difference < 0) {
            check.setDifferenceType("shortage");
        } else {
            check.setDifferenceType("balanced");
        }

        this.updateById(check);
        return ApiResponse.success("盘盈盘亏处理完成，差异数量：" + difference);
    }
}
