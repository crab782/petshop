package com.petshop.service.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.pms.AppointmentExceptionRequest;
import com.petshop.dto.pms.ExceptionInfoVO;
import com.petshop.entity.pms.PmsAppointment;
import com.petshop.entity.pms.PmsAppointmentException;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.pms.PmsAppointmentExceptionMapper;
import com.petshop.mapper.pms.PmsAppointmentMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class PmsAppointmentExceptionServiceImpl implements PmsAppointmentExceptionService {

    @Autowired
    private PmsAppointmentExceptionMapper exceptionMapper;

    @Autowired
    private PmsAppointmentMapper appointmentMapper;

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

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void closeException(Integer merchantId, Integer exceptionId) {
        PmsAppointmentException exception = exceptionMapper.selectById(exceptionId);
        if (exception == null || !exception.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("异常记录不存在");
        }

        exception.setStatus("closed");
        exceptionMapper.updateById(exception);

        log.info("关闭预约异常：exceptionId={}", exceptionId);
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
