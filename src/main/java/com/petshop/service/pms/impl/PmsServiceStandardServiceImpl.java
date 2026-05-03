package com.petshop.service.pms.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.pms.ServiceStandardRequest;
import com.petshop.entity.pms.PmsServiceStandard;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.pms.PmsServiceStandardMapper;
import com.petshop.service.pms.PmsServiceStandardService;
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
public class PmsServiceStandardServiceImpl extends ServiceImpl<PmsServiceStandardMapper, PmsServiceStandard> implements PmsServiceStandardService {

    @Autowired
    private ObjectMapper objectMapper;

    @Override
    public Page<PmsServiceStandard> listStandards(Integer merchantId, Integer serviceItemId, String standardType, Integer status, org.springframework.data.domain.Pageable pageable) {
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
        wrapper.orderByDesc(PmsServiceStandard::getCreatedAt);
        
        return this.page(mpPage, wrapper);
    }

    @Override
    public PmsServiceStandard getById(Integer id) {
        return super.getById(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceStandard create(ServiceStandardRequest request, Integer merchantId) {
        log.info("创建服务标准：merchantId={}, name={}", merchantId, request.getName());

        PmsServiceStandard standard = new PmsServiceStandard();
        standard.setMerchantId(merchantId);
        standard.setName(request.getName());
        standard.setCode(request.getCode());
        standard.setStandardType(request.getStandardType());
        
        if (request.getContent() != null) {
            try {
                String contentJson = objectMapper.writeValueAsString(request.getContent());
                standard.setContent(contentJson);
            } catch (JsonProcessingException e) {
                throw new BadRequestException("标准内容格式错误");
            }
        }
        
        if (request.getCheckItems() != null && !request.getCheckItems().isEmpty()) {
            try {
                String checkItemsJson = objectMapper.writeValueAsString(request.getCheckItems());
                standard.setCheckItems(checkItemsJson);
            } catch (JsonProcessingException e) {
                throw new BadRequestException("检查项格式错误");
            }
        }
        
        standard.setStatus(request.getStatus() != null ? request.getStatus() : 1);
        standard.setIsMandatory(request.getIsMandatory() != null ? request.getIsMandatory() : 0);
        standard.setCreatedAt(LocalDateTime.now());
        standard.setUpdatedAt(LocalDateTime.now());

        this.save(standard);
        log.info("服务标准创建成功：id={}", standard.getId());

        return standard;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceStandard update(Integer id, ServiceStandardRequest request) {
        log.info("更新服务标准：id={}", id);

        PmsServiceStandard existingStandard = this.getById(id);
        if (existingStandard == null) {
            throw new BadRequestException("服务标准不存在");
        }

        if (request.getName() != null) {
            existingStandard.setName(request.getName());
        }
        if (request.getCode() != null) {
            existingStandard.setCode(request.getCode());
        }
        if (request.getStandardType() != null) {
            existingStandard.setStandardType(request.getStandardType());
        }
        if (request.getContent() != null) {
            try {
                String contentJson = objectMapper.writeValueAsString(request.getContent());
                existingStandard.setContent(contentJson);
            } catch (JsonProcessingException e) {
                throw new BadRequestException("标准内容格式错误");
            }
        }
        if (request.getCheckItems() != null) {
            try {
                String checkItemsJson = objectMapper.writeValueAsString(request.getCheckItems());
                existingStandard.setCheckItems(checkItemsJson);
            } catch (JsonProcessingException e) {
                throw new BadRequestException("检查项格式错误");
            }
        }
        if (request.getStatus() != null) {
            existingStandard.setStatus(request.getStatus());
        }
        if (request.getIsMandatory() != null) {
            existingStandard.setIsMandatory(request.getIsMandatory());
        }
        existingStandard.setUpdatedAt(LocalDateTime.now());

        this.updateById(existingStandard);
        log.info("服务标准更新成功：id={}", id);

        return existingStandard;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id) {
        log.info("删除服务标准：id={}", id);

        PmsServiceStandard existingStandard = this.getById(id);
        if (existingStandard == null) {
            throw new BadRequestException("服务标准不存在");
        }

        this.removeById(id);
        log.info("服务标准删除成功：id={}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchDelete(List<Integer> ids) {
        log.info("批量删除服务标准：ids={}", ids);
        this.removeByIds(ids);
        log.info("批量删除服务标准成功");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateStatus(Integer id, Integer status) {
        log.info("更新服务标准状态：id={}, status={}", id, status);

        PmsServiceStandard existingStandard = this.getById(id);
        if (existingStandard == null) {
            throw new BadRequestException("服务标准不存在");
        }

        existingStandard.setStatus(status);
        existingStandard.setUpdatedAt(LocalDateTime.now());
        this.updateById(existingStandard);
        log.info("服务标准状态更新成功：id={}", id);
    }

    @Override
    public List<PmsServiceStandard> listByServiceItemId(Integer serviceItemId) {
        LambdaQueryWrapper<PmsServiceStandard> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceStandard::getServiceItemId, serviceItemId);
        wrapper.orderByDesc(PmsServiceStandard::getCreatedAt);
        return this.list(wrapper);
    }

    @Override
    public List<PmsServiceStandard> listByMerchantId(Integer merchantId) {
        LambdaQueryWrapper<PmsServiceStandard> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceStandard::getMerchantId, merchantId);
        wrapper.orderByDesc(PmsServiceStandard::getCreatedAt);
        return this.list(wrapper);
    }

    @Override
    public List<PmsServiceStandard> listMandatoryStandards(Integer merchantId) {
        LambdaQueryWrapper<PmsServiceStandard> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceStandard::getMerchantId, merchantId);
        wrapper.eq(PmsServiceStandard::getIsMandatory, 1);
        wrapper.orderByDesc(PmsServiceStandard::getCreatedAt);
        return this.list(wrapper);
    }
}
