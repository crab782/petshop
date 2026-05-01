package com.petshop.service.pms.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.pms.*;
import com.petshop.entity.pms.PmsServicePackage;
import com.petshop.entity.pms.PmsServicePackageItem;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.pms.PmsServicePackageMapper;
import com.petshop.mapper.pms.PmsServicePackageItemMapper;
import com.petshop.service.pms.PmsServicePackageService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
public class PmsServicePackageServiceImpl implements PmsServicePackageService {

    @Autowired
    private PmsServicePackageMapper pmsServicePackageMapper;

    @Autowired
    private PmsServicePackageItemMapper pmsServicePackageItemMapper;

    @Autowired
    private ObjectMapper objectMapper;

    @Override
    public List<PmsServicePackage> findByMerchantId(Integer merchantId) {
        log.info("查询商家服务套餐列表：merchantId={}", merchantId);
        return pmsServicePackageMapper.selectByMerchantId(merchantId);
    }

    @Override
    public PmsServicePackage findById(Integer id) {
        log.info("查询服务套餐：id={}", id);
        return pmsServicePackageMapper.selectById(id);
    }

    @Override
    public PmsServicePackage findByIdWithMerchant(Integer id) {
        log.info("查询服务套餐（含商家信息）：id={}", id);
        return pmsServicePackageMapper.selectByIdWithMerchant(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServicePackage create(ServicePackageCreateRequest request, Integer merchantId) {
        log.info("创建服务套餐：merchantId={}, name={}", merchantId, request.getName());

        if (request.getName() == null || request.getName().trim().isEmpty()) {
            throw new BadRequestException("套餐名称不能为空");
        }

        if (request.getPackagePrice() == null || request.getPackagePrice().doubleValue() < 0) {
            throw new BadRequestException("套餐价格无效");
        }

        PmsServicePackage pkg = new PmsServicePackage();
        pkg.setMerchantId(merchantId);
        pkg.setName(request.getName());
        pkg.setDescription(request.getDescription());
        pkg.setType(request.getType() != null ? request.getType() : "package");
        pkg.setOriginalPrice(request.getOriginalPrice());
        pkg.setPackagePrice(request.getPackagePrice());
        pkg.setDiscountRate(request.getDiscountRate());
        pkg.setValidityPeriod(request.getValidityPeriod());
        pkg.setPurchaseLimit(request.getPurchaseLimit());
        pkg.setStatus(request.getStatus() != null ? request.getStatus() : 1);
        pkg.setSalesCount(0);
        pkg.setIcon(request.getIcon());
        pkg.setImages(request.getImages());
        pkg.setCreatedAt(LocalDateTime.now());
        pkg.setUpdatedAt(LocalDateTime.now());

        pmsServicePackageMapper.insert(pkg);
        log.info("服务套餐创建成功：id={}", pkg.getId());

        if (request.getItems() != null && !request.getItems().isEmpty()) {
            for (ServicePackageCreateRequest.PackageItemRequest itemRequest : request.getItems()) {
                PmsServicePackageItem packageItem = new PmsServicePackageItem();
                packageItem.setMerchantId(merchantId);
                packageItem.setPackageId(pkg.getId());
                packageItem.setServiceItemId(itemRequest.getServiceItemId());
                packageItem.setQuantity(itemRequest.getQuantity() != null ? itemRequest.getQuantity() : 1);
                packageItem.setSequence(itemRequest.getSequence() != null ? itemRequest.getSequence() : 0);
                packageItem.setIsRequired(itemRequest.getIsRequired() != null ? itemRequest.getIsRequired() : 1);
                packageItem.setDiscountRate(itemRequest.getDiscountRate());
                packageItem.setCreatedAt(LocalDateTime.now());
                packageItem.setUpdatedAt(LocalDateTime.now());
                pmsServicePackageItemMapper.insert(packageItem);
            }
            log.info("套餐项目添加成功：packageId={}", pkg.getId());
        }

        return pkg;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServicePackage update(Integer id, ServicePackageUpdateRequest request, Integer merchantId) {
        log.info("更新服务套餐：id={}, merchantId={}", id, merchantId);

        PmsServicePackage existingPackage = findByIdWithMerchant(id);
        if (existingPackage == null) {
            throw new BadRequestException("服务套餐不存在");
        }

        if (!existingPackage.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作此服务套餐");
        }

        if (request.getName() != null && request.getName().trim().isEmpty()) {
            throw new BadRequestException("套餐名称不能为空");
        }

        if (request.getPackagePrice() != null && request.getPackagePrice().doubleValue() < 0) {
            throw new BadRequestException("套餐价格无效");
        }

        existingPackage.setName(request.getName());
        existingPackage.setDescription(request.getDescription());
        existingPackage.setType(request.getType());
        existingPackage.setOriginalPrice(request.getOriginalPrice());
        existingPackage.setPackagePrice(request.getPackagePrice());
        existingPackage.setDiscountRate(request.getDiscountRate());
        existingPackage.setValidityPeriod(request.getValidityPeriod());
        existingPackage.setPurchaseLimit(request.getPurchaseLimit());
        existingPackage.setStatus(request.getStatus());
        existingPackage.setIcon(request.getIcon());
        existingPackage.setImages(request.getImages());
        existingPackage.setUpdatedAt(LocalDateTime.now());

        pmsServicePackageMapper.updateById(existingPackage);
        log.info("服务套餐基本信息更新成功：id={}", id);

        if (request.getItems() != null) {
            LambdaQueryWrapper<PmsServicePackageItem> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(PmsServicePackageItem::getPackageId, id);
            pmsServicePackageItemMapper.delete(wrapper);
            log.info("清除旧套餐项目：packageId={}", id);

            for (ServicePackageUpdateRequest.PackageItemRequest itemRequest : request.getItems()) {
                PmsServicePackageItem packageItem = new PmsServicePackageItem();
                packageItem.setMerchantId(merchantId);
                packageItem.setPackageId(id);
                packageItem.setServiceItemId(itemRequest.getServiceItemId());
                packageItem.setQuantity(itemRequest.getQuantity() != null ? itemRequest.getQuantity() : 1);
                packageItem.setSequence(itemRequest.getSequence() != null ? itemRequest.getSequence() : 0);
                packageItem.setIsRequired(itemRequest.getIsRequired() != null ? itemRequest.getIsRequired() : 1);
                packageItem.setDiscountRate(itemRequest.getDiscountRate());
                packageItem.setCreatedAt(LocalDateTime.now());
                packageItem.setUpdatedAt(LocalDateTime.now());
                pmsServicePackageItemMapper.insert(packageItem);
            }
            log.info("新套餐项目添加成功：packageId={}", id);
        }

        return existingPackage;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id, Integer merchantId) {
        log.info("删除服务套餐：id={}, merchantId={}", id, merchantId);

        PmsServicePackage existingPackage = findByIdWithMerchant(id);
        if (existingPackage == null) {
            throw new BadRequestException("服务套餐不存在");
        }

        if (!existingPackage.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作此服务套餐");
        }

        LambdaQueryWrapper<PmsServicePackageItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServicePackageItem::getPackageId, id);
        pmsServicePackageItemMapper.delete(wrapper);
        log.info("删除套餐项目：packageId={}", id);

        pmsServicePackageMapper.deleteById(id);
        log.info("服务套餐删除成功：id={}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int batchUpdateStatus(List<Integer> ids, Integer status, Integer merchantId) {
        log.info("批量更新服务套餐状态：ids={}, status={}, merchantId={}", ids, status, merchantId);

        int updatedCount = 0;
        for (Integer id : ids) {
            PmsServicePackage pkg = findByIdWithMerchant(id);
            if (pkg != null && pkg.getMerchantId().equals(merchantId)) {
                pkg.setStatus(status);
                pkg.setUpdatedAt(LocalDateTime.now());
                pmsServicePackageMapper.updateById(pkg);
                updatedCount++;
            }
        }

        log.info("批量更新服务套餐状态成功：updatedCount={}", updatedCount);
        return updatedCount;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServicePackage enableServicePackage(Integer id, Integer merchantId) {
        log.info("启用服务套餐：id={}, merchantId={}", id, merchantId);
        return updateStatus(id, 1, merchantId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServicePackage disableServicePackage(Integer id, Integer merchantId) {
        log.info("禁用服务套餐：id={}, merchantId={}", id, merchantId);
        return updateStatus(id, 0, merchantId);
    }

    private PmsServicePackage updateStatus(Integer id, Integer status, Integer merchantId) {
        PmsServicePackage pkg = findByIdWithMerchant(id);
        if (pkg == null) {
            throw new BadRequestException("服务套餐不存在");
        }

        if (!pkg.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作此服务套餐");
        }

        pkg.setStatus(status);
        pkg.setUpdatedAt(LocalDateTime.now());
        pmsServicePackageMapper.updateById(pkg);

        log.info("服务套餐状态更新成功：id={}, status={}", id, status);
        return pkg;
    }
}
