package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.pms.ServiceStandardRequest;
import com.petshop.entity.pms.PmsServiceStandard;
import com.petshop.mapper.pms.PmsServiceStandardMapper;
import com.petshop.service.pms.PmsServiceStandardService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
public class PmsServiceStandardServiceImpl extends ServiceImpl<PmsServiceStandardMapper, PmsServiceStandard> implements PmsServiceStandardService {

    @Override
    public Page<PmsServiceStandard> listStandards(Integer merchantId, Integer serviceItemId, String standardType, Integer status, Pageable pageable) {
        Page<PmsServiceStandard> mpPage = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<PmsServiceStandard> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(PmsServiceStandard::getMerchantId, merchantId);
        }
        if (serviceItemId != null) {
            wrapper.eq(PmsServiceStandard::getServiceItemId, serviceItemId);
        }
        if (standardType != null) {
            wrapper.eq(PmsServiceStandard::getStandardType, standardType);
        }
        if (status != null) {
            wrapper.eq(PmsServiceStandard::getStatus, status);
        }
        wrapper.orderByAsc(PmsServiceStandard::getSort);
        return page(mpPage, wrapper);
    }

    @Override
    public PmsServiceStandard getById(Integer id) {
        return baseMapper.selectById(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceStandard create(ServiceStandardRequest request, Integer merchantId) {
        PmsServiceStandard standard = new PmsServiceStandard();
        standard.setMerchantId(merchantId);
        standard.setName(request.getName());
        standard.setDescription(request.getDescription());
        standard.setStandardType(request.getStandardType());
        standard.setStatus(request.getStatus() != null ? request.getStatus() : 1);
        standard.setSort(request.getSort() != null ? request.getSort() : 0);
        standard.setCreatedAt(LocalDateTime.now());
        save(standard);
        return standard;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceStandard update(Integer id, ServiceStandardRequest request) {
        PmsServiceStandard standard = baseMapper.selectById(id);
        if (standard == null) {
            return null;
        }
        if (request.getName() != null) {
            standard.setName(request.getName());
        }
        if (request.getDescription() != null) {
            standard.setDescription(request.getDescription());
        }
        if (request.getStandardType() != null) {
            standard.setStandardType(request.getStandardType());
        }
        if (request.getStatus() != null) {
            standard.setStatus(request.getStatus());
        }
        if (request.getSort() != null) {
            standard.setSort(request.getSort());
        }
        standard.setUpdatedAt(LocalDateTime.now());
        updateById(standard);
        return standard;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id) {
        removeById(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchDelete(List<Integer> ids) {
        removeByIds(ids);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateStatus(Integer id, Integer status) {
        PmsServiceStandard standard = baseMapper.selectById(id);
        if (standard != null) {
            standard.setStatus(status);
            standard.setUpdatedAt(LocalDateTime.now());
            updateById(standard);
        }
    }

    @Override
    public List<PmsServiceStandard> listByServiceItemId(Integer serviceItemId) {
        LambdaQueryWrapper<PmsServiceStandard> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceStandard::getServiceItemId, serviceItemId)
               .orderByAsc(PmsServiceStandard::getSort);
        return list(wrapper);
    }

    @Override
    public List<PmsServiceStandard> listByMerchantId(Integer merchantId) {
        LambdaQueryWrapper<PmsServiceStandard> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceStandard::getMerchantId, merchantId)
               .orderByAsc(PmsServiceStandard::getSort);
        return list(wrapper);
    }

    @Override
    public List<PmsServiceStandard> listMandatoryStandards(Integer merchantId) {
        LambdaQueryWrapper<PmsServiceStandard> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceStandard::getMerchantId, merchantId)
               .eq(PmsServiceStandard::getStatus, 1);
        return list(wrapper);
    }
}
