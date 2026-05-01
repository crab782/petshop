package com.petshop.service.pms.impl;

import com.petshop.dto.pms.ServiceStandardUpdateRequest;
import com.petshop.entity.pms.PmsServiceStandard;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.pms.PmsServiceStandardMapper;
import com.petshop.service.pms.PmsServiceStandardService;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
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
public class PmsServiceStandardServiceImpl implements PmsServiceStandardService {

    @Autowired
    private PmsServiceStandardMapper pmsServiceStandardMapper;

    @Autowired
    private ObjectMapper objectMapper;

    @Override
    public List<PmsServiceStandard> findByMerchantId(Integer merchantId) {
        log.info("查询商家服务标准列表：merchantId={}", merchantId);
        return pmsServiceStandardMapper.selectByMerchantId(merchantId);
    }

    @Override
    public List<PmsServiceStandard> findByServiceItemId(Integer serviceItemId) {
        log.info("查询服务项目标准：serviceItemId={}", serviceItemId);
        return pmsServiceStandardMapper.selectByServiceItemId(serviceItemId);
    }

    @Override
    public PmsServiceStandard findById(Integer id) {
        log.info("查询服务标准：id={}", id);
        return pmsServiceStandardMapper.selectById(id);
    }

    @Override
    public PmsServiceStandard findByIdWithMerchant(Integer id) {
        log.info("查询服务标准（含商家信息）：id={}", id);
        return pmsServiceStandardMapper.selectByIdWithMerchant(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceStandard create(Integer serviceItemId, ServiceStandardUpdateRequest request, Integer merchantId) {
        log.info("创建服务标准：merchantId={}, serviceItemId={}, name={}", merchantId, serviceItemId, request.getName());

        if (request.getName() == null || request.getName().trim().isEmpty()) {
            throw new BadRequestException("标准名称不能为空");
        }

        if (request.getStandardType() == null || request.getStandardType().trim().isEmpty()) {
            throw new BadRequestException("标准类型不能为空");
        }

        PmsServiceStandard standard = new PmsServiceStandard();
        standard.setMerchantId(merchantId);
        standard.setServiceItemId(serviceItemId);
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
        
        standard.setVersion(request.getVersion() != null ? request.getVersion() : "1.0");
        standard.setStatus(request.getStatus() != null ? request.getStatus() : 1);
        standard.setIsMandatory(request.getIsMandatory() != null ? request.getIsMandatory() : 0);
        standard.setCreatedAt(LocalDateTime.now());
        standard.setUpdatedAt(LocalDateTime.now());

        pmsServiceStandardMapper.insert(standard);
        log.info("服务标准创建成功：id={}", standard.getId());

        return standard;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceStandard create(ServiceStandardUpdateRequest request, Integer merchantId) {
        return create(null, request, merchantId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceStandard update(Integer id, ServiceStandardUpdateRequest request, Integer merchantId) {
        log.info("更新服务标准：id={}, merchantId={}", id, merchantId);

        PmsServiceStandard existingStandard = findByIdWithMerchant(id);
        if (existingStandard == null) {
            throw new BadRequestException("服务标准不存在");
        }

        if (!existingStandard.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作此服务标准");
        }

        if (request.getName() != null && request.getName().trim().isEmpty()) {
            throw new BadRequestException("标准名称不能为空");
        }

        existingStandard.setName(request.getName());
        existingStandard.setCode(request.getCode());
        existingStandard.setStandardType(request.getStandardType());
        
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
        
        existingStandard.setVersion(request.getVersion());
        existingStandard.setStatus(request.getStatus());
        existingStandard.setIsMandatory(request.getIsMandatory());
        existingStandard.setUpdatedAt(LocalDateTime.now());

        pmsServiceStandardMapper.updateById(existingStandard);
        log.info("服务标准更新成功：id={}", id);

        return existingStandard;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceStandard update(Integer id, ServiceStandardUpdateRequest request) {
        log.info("更新服务标准（无商家校验）：id={}", id);

        PmsServiceStandard existingStandard = pmsServiceStandardMapper.selectById(id);
        if (existingStandard == null) {
            throw new BadRequestException("服务标准不存在");
        }

        if (request.getName() != null && !request.getName().trim().isEmpty()) {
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
        
        if (request.getVersion() != null) {
            existingStandard.setVersion(request.getVersion());
        }
        if (request.getStatus() != null) {
            existingStandard.setStatus(request.getStatus());
        }
        if (request.getIsMandatory() != null) {
            existingStandard.setIsMandatory(request.getIsMandatory());
        }
        existingStandard.setUpdatedAt(LocalDateTime.now());

        pmsServiceStandardMapper.updateById(existingStandard);
        log.info("服务标准更新成功：id={}", id);

        return existingStandard;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id, Integer merchantId) {
        log.info("删除服务标准：id={}, merchantId={}", id, merchantId);

        PmsServiceStandard existingStandard = findByIdWithMerchant(id);
        if (existingStandard == null) {
            throw new BadRequestException("服务标准不存在");
        }

        if (!existingStandard.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作此服务标准");
        }

        pmsServiceStandardMapper.deleteById(id);
        log.info("服务标准删除成功：id={}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int batchUpdateStatus(List<Integer> ids, Integer status, Integer merchantId) {
        log.info("批量更新服务标准状态：ids={}, status={}, merchantId={}", ids, status, merchantId);

        int updatedCount = 0;
        for (Integer id : ids) {
            PmsServiceStandard standard = findByIdWithMerchant(id);
            if (standard != null && standard.getMerchantId().equals(merchantId)) {
                standard.setStatus(status);
                standard.setUpdatedAt(LocalDateTime.now());
                pmsServiceStandardMapper.updateById(standard);
                updatedCount++;
            }
        }

        log.info("批量更新服务标准状态成功：updatedCount={}", updatedCount);
        return updatedCount;
    }
}
