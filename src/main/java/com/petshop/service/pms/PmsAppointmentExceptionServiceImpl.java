package com.petshop.service.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.AppointmentExceptionDTO;
import com.petshop.dto.pms.AppointmentExceptionRequest;
import com.petshop.dto.pms.ExceptionInfoVO;
import com.petshop.entity.pms.PmsAppointment;
import com.petshop.entity.pms.PmsAppointmentException;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.pms.PmsAppointmentExceptionMapper;
import com.petshop.mapper.pms.PmsAppointmentMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
public class PmsAppointmentExceptionServiceImpl implements PmsAppointmentExceptionService {

    @Autowired
    private PmsAppointmentExceptionMapper exceptionMapper;

    @Autowired
    private PmsAppointmentMapper appointmentMapper;

    @Override
    public Class<PmsAppointmentException> getEntityClass() {
        return PmsAppointmentException.class;
    }

    @Override
    public Page<PmsAppointmentException> listExceptions(Integer merchantId, Integer appointmentId, String exceptionType, String status, Pageable pageable) {
        LambdaQueryWrapper<PmsAppointmentException> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsAppointmentException::getMerchantId, merchantId);
        if (appointmentId != null) {
            wrapper.eq(PmsAppointmentException::getAppointmentId, appointmentId);
        }
        if (exceptionType != null && !exceptionType.isEmpty()) {
            wrapper.eq(PmsAppointmentException::getExceptionType, exceptionType);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(PmsAppointmentException::getStatus, status);
        }
        wrapper.orderByDesc(PmsAppointmentException::getCreatedAt);
        
        Page<PmsAppointmentException> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        return exceptionMapper.selectPage(page, wrapper);
    }

    @Override
    public PmsAppointmentException getById(Integer id) {
        return exceptionMapper.selectById(id);
    }

    @Override
    public PmsAppointmentException create(AppointmentExceptionRequest request) {
        PmsAppointmentException exception = new PmsAppointmentException();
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
    public PmsAppointmentException handleException(Integer id, String handleMethod, String handleResult, Integer handlerId) {
        PmsAppointmentException exception = exceptionMapper.selectById(id);
        if (exception == null) {
            throw new BadRequestException("异常记录不存在");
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
    public PmsAppointmentException handleWithCompensation(Integer id, String handleMethod, String handleResult, BigDecimal compensationAmount, Integer handlerId) {
        PmsAppointmentException exception = exceptionMapper.selectById(id);
        if (exception == null) {
            throw new BadRequestException("异常记录不存在");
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
    public void closeException(Integer id, Integer handlerId) {
        PmsAppointmentException exception = exceptionMapper.selectById(id);
        if (exception == null) {
            throw new BadRequestException("异常记录不存在");
        }
        exception.setStatus("closed");
        exception.setHandlerId(handlerId);
        exception.setUpdatedAt(LocalDateTime.now());
        exceptionMapper.updateById(exception);
    }

    @Override
    public void batchHandle(List<Integer> ids, String handleMethod, String handleResult, Integer handlerId) {
        for (Integer id : ids) {
            try {
                handleException(id, handleMethod, handleResult, handlerId);
            } catch (Exception e) {
                log.error("批量处理异常失败，id: {}", id, e);
            }
        }
    }

    @Override
    public long countByMerchantId(Integer merchantId, String status) {
        LambdaQueryWrapper<PmsAppointmentException> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsAppointmentException::getMerchantId, merchantId);
        if (status != null && !status.isEmpty()) {
            wrapper.eq(PmsAppointmentException::getStatus, status);
        }
        return exceptionMapper.selectCount(wrapper);
    }

    @Override
    public Map<String, Long> countByExceptionType(Integer merchantId) {
        Map<String, Long> result = new HashMap<>();
        LambdaQueryWrapper<PmsAppointmentException> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsAppointmentException::getMerchantId, merchantId);
        List<PmsAppointmentException> exceptions = exceptionMapper.selectList(wrapper);
        for (PmsAppointmentException exception : exceptions) {
            String type = exception.getExceptionType();
            result.put(type, result.getOrDefault(type, 0L) + 1);
        }
        return result;
    }

    @Override
    public List<PmsAppointmentException> listPendingExceptions() {
        LambdaQueryWrapper<PmsAppointmentException> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsAppointmentException::getStatus, "pending");
        wrapper.orderByDesc(PmsAppointmentException::getCreatedAt);
        return exceptionMapper.selectList(wrapper);
    }

    @Override
    public BigDecimal getTotalCompensation(Integer merchantId, java.time.LocalDate startDate, java.time.LocalDate endDate) {
        LambdaQueryWrapper<PmsAppointmentException> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsAppointmentException::getMerchantId, merchantId);
        wrapper.isNotNull(PmsAppointmentException::getCompensationAmount);
        List<PmsAppointmentException> exceptions = exceptionMapper.selectList(wrapper);
        return exceptions.stream()
                .filter(e -> e.getCompensationAmount() != null)
                .map(PmsAppointmentException::getCompensationAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    @Override
    public AppointmentExceptionDTO getExceptionOverview(Integer merchantId) {
        AppointmentExceptionDTO dto = new AppointmentExceptionDTO();
        dto.setTotalCount((int) countByMerchantId(merchantId, null));
        dto.setPendingCount((int) countByMerchantId(merchantId, "pending"));
        dto.setHandledCount((int) countByMerchantId(merchantId, "handled"));
        dto.setClosedCount((int) countByMerchantId(merchantId, "closed"));
        return dto;
    }

    @Override
    public boolean save(PmsAppointmentException entity) {
        exceptionMapper.insert(entity);
        return true;
    }

    @Override
    public boolean updateById(PmsAppointmentException entity) {
        exceptionMapper.updateById(entity);
        return true;
    }

    @Override
    public boolean removeById(Integer id) {
        exceptionMapper.deleteById(id);
        return true;
    }

    @Override
    public List<ExceptionInfoVO> getExceptions(Integer merchantId, String status) {
        List<PmsAppointmentException> exceptions;
        if (status != null && !status.isEmpty()) {
            exceptions = exceptionMapper.selectByMerchantAndStatus(merchantId, status);
        } else {
            LambdaQueryWrapper<PmsAppointmentException> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(PmsAppointmentException::getMerchantId, merchantId)
                    .orderByDesc(PmsAppointmentException::getCreatedAt);
            exceptions = exceptionMapper.selectList(wrapper);
        }

        return exceptions.stream().map(this::convertToVO).collect(Collectors.toList());
    }

    @Override
    public ExceptionInfoVO getExceptionById(Integer merchantId, Integer id) {
        PmsAppointmentException exception = exceptionMapper.selectById(id);
        if (exception == null || !exception.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("异常记录不存在");
        }
        return convertToVO(exception);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsAppointmentException reportException(Integer merchantId, Integer appointmentId, AppointmentExceptionRequest request) {
        PmsAppointment appointment = appointmentMapper.selectById(appointmentId);
        if (appointment == null || !appointment.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("预约不存在");
        }

        PmsAppointmentException exception = new PmsAppointmentException();
        exception.setMerchantId(merchantId);
        exception.setAppointmentId(appointmentId);
        exception.setExceptionType(request.getExceptionType());
        exception.setDescription(request.getDescription());
        exception.setHandlerId(request.getHandlerId());
        exception.setHandleMethod(request.getHandleMethod());
        exception.setHandleResult(request.getHandleResult());
        exception.setCompensationAmount(request.getCompensationAmount());
        exception.setStatus("pending");

        exceptionMapper.insert(exception);

        log.info("上报预约异常：exceptionId={}, appointmentId={}, type={}",
                exception.getId(), appointmentId, request.getExceptionType());

        return exception;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void handleException(Integer merchantId, Integer exceptionId, String handleMethod, String handleResult) {
        PmsAppointmentException exception = exceptionMapper.selectById(exceptionId);
        if (exception == null || !exception.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("异常记录不存在");
        }

        exception.setHandleMethod(handleMethod);
        exception.setHandleResult(handleResult);
        exception.setStatus("handled");
        exceptionMapper.updateById(exception);

        log.info("处理预约异常：exceptionId={}, method={}, result={}", exceptionId, handleMethod, handleResult);
    }

    private ExceptionInfoVO convertToVO(PmsAppointmentException exception) {
        ExceptionInfoVO vo = new ExceptionInfoVO();
        vo.setId(exception.getId());
        vo.setAppointmentId(exception.getAppointmentId());
        vo.setExceptionType(exception.getExceptionType());
        vo.setDescription(exception.getDescription());
        vo.setHandlerId(exception.getHandlerId());
        vo.setHandleMethod(exception.getHandleMethod());
        vo.setHandleResult(exception.getHandleResult());
        vo.setCompensationAmount(exception.getCompensationAmount());
        vo.setStatus(exception.getStatus());
        vo.setCreatedAt(exception.getCreatedAt());
        vo.setUpdatedAt(exception.getUpdatedAt());

        PmsAppointment appointment = appointmentMapper.selectById(exception.getAppointmentId());
        if (appointment != null) {
            vo.setAppointmentNo(appointment.getAppointmentNo());
        }

        return vo;
    }
}
