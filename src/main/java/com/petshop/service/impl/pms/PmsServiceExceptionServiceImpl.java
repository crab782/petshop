package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.ServiceExceptionHandleRequest;
import com.petshop.dto.ServiceExceptionRequest;
import com.petshop.entity.pms.PmsServiceException;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.pms.PmsServiceExceptionMapper;
import com.petshop.service.pms.PmsServiceExceptionService;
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
public class PmsServiceExceptionServiceImpl implements PmsServiceExceptionService {

    @Resource
    private PmsServiceExceptionMapper exceptionMapper;

    @Override
    @Transactional
    public PmsServiceException report(ServiceExceptionRequest request, Integer reporterId, Integer merchantId) {
        PmsServiceException exception = new PmsServiceException();
        exception.setMerchantId(merchantId);
        exception.setRecordId(request.getRecordId());
        exception.setAppointmentId(request.getAppointmentId());
        exception.setExceptionType(request.getExceptionType());
        exception.setDescription(request.getDescription());
        exception.setSeverityLevel(request.getSeverityLevel() != null ? request.getSeverityLevel() : "medium");
        exception.setReporterId(reporterId);
        exception.setReportTime(LocalDateTime.now());
        exception.setStatus("reported");
        exception.setCompensationAmount(request.getCompensationAmount());
        exception.setLossAmount(request.getLossAmount());
        
        exceptionMapper.insert(exception);
        
        if ("high".equals(exception.getSeverityLevel()) || "critical".equals(exception.getSeverityLevel())) {
            log.warn("上报严重异常：类型={}, 描述={}, 商家 ID={}", 
                exception.getExceptionType(), exception.getDescription(), merchantId);
        }
        
        return exception;
    }

    @Override
    public PmsServiceException getById(Integer id, Integer merchantId) {
        PmsServiceException exception = exceptionMapper.selectById(id);
        if (exception == null || !exception.getMerchantId().equals(merchantId)) {
            throw new ResourceNotFoundException("异常记录不存在");
        }
        return exception;
    }

    @Override
    public Page<PmsServiceException> list(Integer merchantId, String exceptionType, String severityLevel, String status, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<PmsServiceException> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(
                pageable.getPageNumber() + 1, 
                pageable.getPageSize()
            );
        
        LambdaQueryWrapper<PmsServiceException> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceException::getMerchantId, merchantId);
        
        if (exceptionType != null) {
            wrapper.eq(PmsServiceException::getExceptionType, exceptionType);
        }
        
        if (severityLevel != null) {
            wrapper.eq(PmsServiceException::getSeverityLevel, severityLevel);
        }
        
        if (status != null) {
            wrapper.eq(PmsServiceException::getStatus, status);
        }
        
        wrapper.orderByDesc(PmsServiceException::getReportTime);
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<PmsServiceException> result = 
            exceptionMapper.selectPage(page, wrapper);
        
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public List<PmsServiceException> listByRecordId(Integer recordId, Integer merchantId) {
        LambdaQueryWrapper<PmsServiceException> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceException::getRecordId, recordId)
               .eq(PmsServiceException::getMerchantId, merchantId)
               .orderByDesc(PmsServiceException::getReportTime);
        return exceptionMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public PmsServiceException handle(Integer id, ServiceExceptionHandleRequest request, Integer merchantId) {
        PmsServiceException exception = getById(id, merchantId);
        
        if (request.getHandlePlan() != null) {
            exception.setHandlePlan(request.getHandlePlan());
        }
        
        if (request.getHandleProcess() != null) {
            exception.setHandleProcess(request.getHandleProcess());
        }
        
        if (request.getHandleResult() != null) {
            exception.setHandleResult(request.getHandleResult());
        }
        
        if (request.getHandlerId() != null) {
            exception.setHandlerId(request.getHandlerId());
        }
        
        exception.setStatus("handled");
        exception.setUpdatedAt(LocalDateTime.now());
        exceptionMapper.updateById(exception);
        
        return exception;
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        PmsServiceException exception = getById(id, merchantId);
        exceptionMapper.deleteById(id);
    }

    @Override
    public void autoDetectExceptions(Integer recordId, Integer merchantId) {
        log.info("自动检测服务记录 {} 的异常情况", recordId);
    }

    @Override
    public List<PmsServiceException> getHighPriorityExceptions(Integer merchantId) {
        LambdaQueryWrapper<PmsServiceException> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceException::getMerchantId, merchantId)
               .in(PmsServiceException::getSeverityLevel, List.of("high", "critical"))
               .ne(PmsServiceException::getStatus, "closed")
               .orderByDesc(PmsServiceException::getReportTime);
        return exceptionMapper.selectList(wrapper);
    }
}
