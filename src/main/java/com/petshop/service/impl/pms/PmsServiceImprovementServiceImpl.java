package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.ServiceImprovementRequest;
import com.petshop.dto.ServiceImprovementUpdateRequest;
import com.petshop.entity.pms.PmsServiceImprovement;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.NotFoundException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.pms.PmsServiceImprovementMapper;
import com.petshop.service.pms.PmsServiceImprovementService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class PmsServiceImprovementServiceImpl implements PmsServiceImprovementService {

    @Resource
    private PmsServiceImprovementMapper improvementMapper;

    @Override
    @Transactional
    public PmsServiceImprovement create(ServiceImprovementRequest request, Integer merchantId) {
        PmsServiceImprovement improvement = new PmsServiceImprovement();
        improvement.setMerchantId(merchantId);
        improvement.setSourceType(request.getSourceType());
        improvement.setSourceId(request.getSourceId());
        improvement.setProblemDescription(request.getProblemDescription());
        improvement.setRootCause(request.getRootCause());
        improvement.setImprovementPlan(request.getImprovementPlan());
        improvement.setExpectedEffect(request.getExpectedEffect());
        improvement.setResponsiblePerson(request.getResponsiblePerson());
        improvement.setDeadline(request.getDeadline());
        improvement.setImplementationStatus("pending");
        
        improvementMapper.insert(improvement);
        return improvement;
    }

    @Override
    @Transactional
    public PmsServiceImprovement update(Integer id, ServiceImprovementUpdateRequest request, Integer merchantId) {
        PmsServiceImprovement improvement = getById(id, merchantId);
        
        if (request.getRootCause() != null) {
            improvement.setRootCause(request.getRootCause());
        }
        if (request.getImprovementPlan() != null) {
            improvement.setImprovementPlan(request.getImprovementPlan());
        }
        if (request.getExpectedEffect() != null) {
            improvement.setExpectedEffect(request.getExpectedEffect());
        }
        if (request.getResponsiblePerson() != null) {
            improvement.setResponsiblePerson(request.getResponsiblePerson());
        }
        if (request.getDeadline() != null) {
            improvement.setDeadline(request.getDeadline());
        }
        if (request.getImplementationStatus() != null) {
            improvement.setImplementationStatus(request.getImplementationStatus());
        }
        if (request.getEffectEvaluation() != null) {
            improvement.setEffectEvaluation(request.getEffectEvaluation());
        }
        
        improvement.setUpdatedAt(LocalDateTime.now());
        improvementMapper.updateById(improvement);
        return improvement;
    }

    @Override
    public PmsServiceImprovement getById(Integer id, Integer merchantId) {
        PmsServiceImprovement improvement = improvementMapper.selectById(id);
        if (improvement == null || !improvement.getMerchantId().equals(merchantId)) {
            throw new ResourceNotFoundException("改进方案不存在");
        }
        return improvement;
    }

    @Override
    public Page<PmsServiceImprovement> list(Integer merchantId, String sourceType, String implementationStatus, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<PmsServiceImprovement> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(
                pageable.getPageNumber() + 1, 
                pageable.getPageSize()
            );
        
        LambdaQueryWrapper<PmsServiceImprovement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceImprovement::getMerchantId, merchantId);
        
        if (sourceType != null) {
            wrapper.eq(PmsServiceImprovement::getSourceType, sourceType);
        }
        
        if (implementationStatus != null) {
            wrapper.eq(PmsServiceImprovement::getImplementationStatus, implementationStatus);
        }
        
        wrapper.orderByDesc(PmsServiceImprovement::getCreatedAt);
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<PmsServiceImprovement> result = 
            improvementMapper.selectPage(page, wrapper);
        
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public List<PmsServiceImprovement> listBySource(String sourceType, Integer sourceId, Integer merchantId) {
        LambdaQueryWrapper<PmsServiceImprovement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceImprovement::getSourceType, sourceType)
               .eq(PmsServiceImprovement::getSourceId, sourceId)
               .eq(PmsServiceImprovement::getMerchantId, merchantId)
               .orderByDesc(PmsServiceImprovement::getCreatedAt);
        return improvementMapper.selectList(wrapper);
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        PmsServiceImprovement improvement = getById(id, merchantId);
        improvementMapper.deleteById(id);
    }

    @Override
    @Transactional
    public PmsServiceImprovement verifyEffect(Integer id, String effectEvaluation, Integer merchantId) {
        PmsServiceImprovement improvement = getById(id, merchantId);
        improvement.setEffectEvaluation(effectEvaluation);
        improvement.setImplementationStatus("verified");
        improvement.setUpdatedAt(LocalDateTime.now());
        improvementMapper.updateById(improvement);
        return improvement;
    }
}
