package com.petshop.service.pms.impl;

import com.petshop.dto.pms.*;
import com.petshop.entity.pms.PmsServiceItem;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.pms.PmsServiceItemMapper;
import com.petshop.service.pms.PmsServiceItemService;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
public class PmsServiceItemServiceImpl implements PmsServiceItemService {

    @Autowired
    private PmsServiceItemMapper pmsServiceItemMapper;

    @Override
    public List<PmsServiceItem> findByMerchantId(Integer merchantId) {
        log.info("查询商家服务项目列表：merchantId={}", merchantId);
        LambdaQueryWrapper<PmsServiceItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceItem::getMerchantId, merchantId);
        wrapper.orderByDesc(PmsServiceItem::getCreatedAt);
        return pmsServiceItemMapper.selectList(wrapper);
    }

    @Override
    public List<PmsServiceItem> findByMerchantIdAndStatus(Integer merchantId, Integer status) {
        log.info("查询商家服务项目列表：merchantId={}, status={}", merchantId, status);
        LambdaQueryWrapper<PmsServiceItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceItem::getMerchantId, merchantId);
        wrapper.eq(PmsServiceItem::getStatus, status);
        wrapper.orderByDesc(PmsServiceItem::getCreatedAt);
        return pmsServiceItemMapper.selectList(wrapper);
    }

    @Override
    public PmsServiceItem findById(Integer id) {
        log.info("查询服务项目：id={}", id);
        return pmsServiceItemMapper.selectById(id);
    }

    @Override
    public PmsServiceItem findByIdWithMerchant(Integer id) {
        log.info("查询服务项目（含商家信息）：id={}", id);
        return pmsServiceItemMapper.selectById(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceItem create(ServiceItemCreateRequest request, Integer merchantId) {
        log.info("创建服务项目：merchantId={}, name={}", merchantId, request.getName());

        if (request.getName() == null || request.getName().trim().isEmpty()) {
            throw new BadRequestException("服务名称不能为空");
        }

        if (request.getPrice() == null || request.getPrice().doubleValue() < 0) {
            throw new BadRequestException("服务价格无效");
        }

        if (request.getDuration() == null || request.getDuration() <= 0) {
            throw new BadRequestException("服务时长无效");
        }

        PmsServiceItem serviceItem = new PmsServiceItem();
        serviceItem.setMerchantId(merchantId);
        serviceItem.setCategoryId(request.getCategoryId());
        serviceItem.setName(request.getName());
        serviceItem.setCode(request.getCode());
        serviceItem.setDescription(request.getDescription());
        serviceItem.setType(request.getType() != null ? request.getType() : "general");
        serviceItem.setDuration(request.getDuration());
        serviceItem.setPrice(request.getPrice());
        serviceItem.setCostPrice(request.getCostPrice());
        serviceItem.setUnit(request.getUnit() != null ? request.getUnit() : "次");
        serviceItem.setStatus(request.getStatus() != null ? request.getStatus() : 1);
        serviceItem.setServiceProcessId(request.getServiceProcessId());
        serviceItem.setStandardId(request.getStandardId());
        serviceItem.setSortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0);
        serviceItem.setIsPopular(request.getIsPopular() != null ? request.getIsPopular() : 0);
        serviceItem.setIcon(request.getIcon());
        serviceItem.setImages(request.getImages());
        serviceItem.setCreatedAt(LocalDateTime.now());
        serviceItem.setUpdatedAt(LocalDateTime.now());

        pmsServiceItemMapper.insert(serviceItem);
        log.info("服务项目创建成功：id={}", serviceItem.getId());

        return serviceItem;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceItem update(Integer id, ServiceItemUpdateRequest request, Integer merchantId) {
        log.info("更新服务项目：id={}, merchantId={}", id, merchantId);

        PmsServiceItem existingItem = findByIdWithMerchant(id);
        if (existingItem == null) {
            throw new BadRequestException("服务项目不存在");
        }

        if (!existingItem.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作此服务项目");
        }

        if (request.getName() != null && request.getName().trim().isEmpty()) {
            throw new BadRequestException("服务名称不能为空");
        }

        if (request.getPrice() != null && request.getPrice().doubleValue() < 0) {
            throw new BadRequestException("服务价格无效");
        }

        if (request.getDuration() != null && request.getDuration() <= 0) {
            throw new BadRequestException("服务时长无效");
        }

        existingItem.setCategoryId(request.getCategoryId());
        existingItem.setName(request.getName());
        existingItem.setCode(request.getCode());
        existingItem.setDescription(request.getDescription());
        existingItem.setType(request.getType());
        existingItem.setDuration(request.getDuration());
        existingItem.setPrice(request.getPrice());
        existingItem.setCostPrice(request.getCostPrice());
        existingItem.setUnit(request.getUnit());
        existingItem.setStatus(request.getStatus());
        existingItem.setServiceProcessId(request.getServiceProcessId());
        existingItem.setStandardId(request.getStandardId());
        existingItem.setSortOrder(request.getSortOrder());
        existingItem.setIsPopular(request.getIsPopular());
        existingItem.setIcon(request.getIcon());
        existingItem.setImages(request.getImages());
        existingItem.setUpdatedAt(LocalDateTime.now());

        pmsServiceItemMapper.updateById(existingItem);
        log.info("服务项目更新成功：id={}", id);

        return existingItem;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id, Integer merchantId) {
        log.info("删除服务项目：id={}, merchantId={}", id, merchantId);

        PmsServiceItem existingItem = findByIdWithMerchant(id);
        if (existingItem == null) {
            throw new BadRequestException("服务项目不存在");
        }

        if (!existingItem.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作此服务项目");
        }

        pmsServiceItemMapper.deleteById(id);
        log.info("服务项目删除成功：id={}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchDelete(List<Integer> ids, Integer merchantId) {
        log.info("批量删除服务项目：ids={}, merchantId={}", ids, merchantId);

        for (Integer id : ids) {
            delete(id, merchantId);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int batchUpdateStatus(List<Integer> ids, Integer status, Integer merchantId) {
        log.info("批量更新服务项目状态：ids={}, status={}, merchantId={}", ids, status, merchantId);

        int updatedCount = 0;
        for (Integer id : ids) {
            PmsServiceItem item = findByIdWithMerchant(id);
            if (item != null && item.getMerchantId().equals(merchantId)) {
                item.setStatus(status);
                item.setUpdatedAt(LocalDateTime.now());
                pmsServiceItemMapper.updateById(item);
                updatedCount++;
            }
        }

        log.info("批量更新服务项目状态成功：updatedCount={}", updatedCount);
        return updatedCount;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceItem enableServiceItem(Integer id, Integer merchantId) {
        log.info("启用服务项目：id={}, merchantId={}", id, merchantId);
        return updateStatus(id, 1, merchantId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceItem disableServiceItem(Integer id, Integer merchantId) {
        log.info("禁用服务项目：id={}, merchantId={}", id, merchantId);
        return updateStatus(id, 0, merchantId);
    }

    private PmsServiceItem updateStatus(Integer id, Integer status, Integer merchantId) {
        PmsServiceItem item = findByIdWithMerchant(id);
        if (item == null) {
            throw new BadRequestException("服务项目不存在");
        }

        if (!item.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作此服务项目");
        }

        item.setStatus(status);
        item.setUpdatedAt(LocalDateTime.now());
        pmsServiceItemMapper.updateById(item);

        log.info("服务项目状态更新成功：id={}, status={}", id, status);
        return item;
    }
}
