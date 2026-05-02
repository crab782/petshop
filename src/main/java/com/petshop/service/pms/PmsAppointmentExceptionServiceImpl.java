package com.petshop.service.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.pms.AppointmentExceptionDTO;
import com.petshop.dto.pms.AppointmentExceptionRequest;
import com.petshop.dto.pms.ExceptionInfoVO;
import com.petshop.entity.pms.PmsAppointmentException;
import com.petshop.mapper.pms.PmsAppointmentExceptionMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class PmsAppointmentExceptionServiceImpl extends ServiceImpl<PmsAppointmentExceptionMapper, PmsAppointmentException> implements PmsAppointmentExceptionService {

    @Autowired
    private PmsAppointmentExceptionMapper exceptionMapper;

    @Override
    public Page<PmsAppointmentException> listExceptions(Integer merchantId, Integer appointmentId, String exceptionType, String status, Pageable pageable) {
        LambdaQueryWrapper<PmsAppointmentException> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(PmsAppointmentException::getMerchantId, merchantId);
        }
        if (appointmentId != null) {
            wrapper.eq(PmsAppointmentException::getAppointmentId, appointmentId);
        }
        if (exceptionType != null) {
            wrapper.eq(PmsAppointmentException::getExceptionType, exceptionType);
        }
        if (status != null) {
            wrapper.eq(PmsAppointmentException::getStatus, status);
        }
        wrapper.orderByDesc(PmsAppointmentException::getCreatedAt);

        Page<PmsAppointmentException> page = new Page<>(pageable.getPageNumber(), pageable.getPageSize());
        return exceptionMapper.selectPage(page, wrapper);
    }

    @Override
    public PmsAppointmentException getById(Integer id) {
        return exceptionMapper.selectById(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsAppointmentException create(AppointmentExceptionRequest request) {
        PmsAppointmentException exception = new PmsAppointmentException();
        exception.setMerchantId(request.getMerchantId());
        exception.setAppointmentId(request.getAppointmentId());
        exception.setExceptionType(request.getExceptionType());
        exception.setDescription(request.getDescription());
        exception.setHandlerId(request.getHandlerId());
        exception.setHandleMethod(request.getHandleMethod());
        exception.setHandleResult(request.getHandleResult());
        exception.setCompensationAmount(request.getCompensationAmount());
        exception.setStatus("pending");
        exception.setCreatedAt(LocalDateTime.now());
        exceptionMapper.insert(exception);
        return exception;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsAppointmentException handleException(Integer id, String handleMethod, String handleResult, Integer handlerId) {
        PmsAppointmentException exception = exceptionMapper.selectById(id);
        if (exception == null) {
            throw new RuntimeException("异常记录不存在");
        }
        exception.setHandleMethod(handleMethod);
        exception.setHandleResult(handleResult);
        exception.setHandlerId(handlerId);
        exception.setStatus("handled");
        exception.setUpdatedAt(LocalDateTime.now());
        exceptionMapper.updateById(exception);
        return exception;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsAppointmentException handleWithCompensation(Integer id, String handleMethod, String handleResult, BigDecimal compensationAmount, Integer handlerId) {
        PmsAppointmentException exception = exceptionMapper.selectById(id);
        if (exception == null) {
            throw new RuntimeException("异常记录不存在");
        }
        exception.setHandleMethod(handleMethod);
        exception.setHandleResult(handleResult);
        exception.setCompensationAmount(compensationAmount);
        exception.setHandlerId(handlerId);
        exception.setStatus("handled");
        exception.setUpdatedAt(LocalDateTime.now());
        exceptionMapper.updateById(exception);
        return exception;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void closeException(Integer id, Integer handlerId) {
        PmsAppointmentException exception = exceptionMapper.selectById(id);
        if (exception == null) {
            throw new RuntimeException("异常记录不存在");
        }
        exception.setStatus("closed");
        exception.setHandlerId(handlerId);
        exception.setUpdatedAt(LocalDateTime.now());
        exceptionMapper.updateById(exception);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchHandle(List<Integer> ids, String handleMethod, String handleResult, Integer handlerId) {
        for (Integer id : ids) {
            handleException(id, handleMethod, handleResult, handlerId);
        }
    }

    @Override
    public long countByMerchantId(Integer merchantId, String status) {
        LambdaQueryWrapper<PmsAppointmentException> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsAppointmentException::getMerchantId, merchantId);
        if (status != null) {
            wrapper.eq(PmsAppointmentException::getStatus, status);
        }
        return exceptionMapper.selectCount(wrapper);
    }

    @Override
    public Map<String, Long> countByExceptionType(Integer merchantId) {
        LambdaQueryWrapper<PmsAppointmentException> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsAppointmentException::getMerchantId, merchantId);
        List<PmsAppointmentException> list = exceptionMapper.selectList(wrapper);
        return list.stream().collect(java.util.stream.Collectors.groupingBy(
                e -> e.getExceptionType() != null ? e.getExceptionType() : "UNKNOWN",
                java.util.stream.Collectors.counting()));
    }

    @Override
    public List<PmsAppointmentException> listPendingExceptions() {
        LambdaQueryWrapper<PmsAppointmentException> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsAppointmentException::getStatus, "pending");
        return exceptionMapper.selectList(wrapper);
    }

    @Override
    public BigDecimal getTotalCompensation(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<PmsAppointmentException> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsAppointmentException::getMerchantId, merchantId);
        wrapper.isNotNull(PmsAppointmentException::getCompensationAmount);
        if (startDate != null) {
            wrapper.ge(PmsAppointmentException::getCreatedAt, startDate.atStartOfDay());
        }
        if (endDate != null) {
            wrapper.le(PmsAppointmentException::getCreatedAt, endDate.plusDays(1).atStartOfDay());
        }
        List<PmsAppointmentException> list = exceptionMapper.selectList(wrapper);
        return list.stream()
                .map(PmsAppointmentException::getCompensationAmount)
                .filter(a -> a != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    @Override
    public AppointmentExceptionDTO getExceptionOverview(Integer merchantId) {
        AppointmentExceptionDTO dto = new AppointmentExceptionDTO();
        dto.setTotalCount(countByMerchantId(merchantId, null));
        dto.setPendingCount(countByMerchantId(merchantId, "pending"));
        dto.setHandledCount(countByMerchantId(merchantId, "handled"));
        dto.setClosedCount(countByMerchantId(merchantId, "closed"));
        dto.setTotalCompensation(getTotalCompensation(merchantId, null, null));
        return dto;
    }

    @Override
    public List<ExceptionInfoVO> getExceptions(Integer merchantId, String status) {
        LambdaQueryWrapper<PmsAppointmentException> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsAppointmentException::getMerchantId, merchantId);
        if (status != null) {
            wrapper.eq(PmsAppointmentException::getStatus, status);
        }
        wrapper.orderByDesc(PmsAppointmentException::getCreatedAt);
        List<PmsAppointmentException> list = exceptionMapper.selectList(wrapper);
        return list.stream().map(e -> {
            ExceptionInfoVO vo = new ExceptionInfoVO();
            vo.setId(e.getId());
            vo.setAppointmentId(e.getAppointmentId());
            vo.setExceptionType(e.getExceptionType());
            vo.setDescription(e.getDescription());
            vo.setHandlerId(e.getHandlerId());
            vo.setHandleMethod(e.getHandleMethod());
            vo.setHandleResult(e.getHandleResult());
            vo.setCompensationAmount(e.getCompensationAmount());
            vo.setStatus(e.getStatus());
            vo.setCreatedAt(e.getCreatedAt());
            vo.setUpdatedAt(e.getUpdatedAt());
            return vo;
        }).collect(java.util.stream.Collectors.toList());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsAppointmentException reportException(Integer merchantId, Integer appointmentId, AppointmentExceptionRequest request) {
        PmsAppointmentException exception = new PmsAppointmentException();
        exception.setMerchantId(merchantId);
        exception.setAppointmentId(appointmentId);
        exception.setExceptionType(request.getExceptionType());
        exception.setDescription(request.getDescription());
        exception.setHandlerId(request.getHandlerId());
        exception.setStatus("pending");
        exception.setCreatedAt(LocalDateTime.now());
        exceptionMapper.insert(exception);
        return exception;
    }
}
