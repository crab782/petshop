package com.petshop.service.exception.impl;

import com.petshop.service.exception.ExceptionHandleResult;
import com.petshop.service.exception.CompensationResult;

import com.petshop.service.exception.ExceptionHandlerService;
import com.petshop.entity.exception.ExceptionRecord;
import com.petshop.entity.exception.ExceptionRule;
import java.util.Map;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;

@Primary
@Service("exceptionHandlerServiceImpl_com_petshop_service_exception_impl")
public class ExceptionHandlerServiceImpl implements ExceptionHandlerService {

    @Override
    public ExceptionHandleResult handleException(ExceptionRecord exceptionRecord) {
        return null;
    }

    @Override
    public ExceptionHandleResult handleException(ExceptionRecord exceptionRecord, ExceptionRule rule) {
        return null;
    }

    @Override
    public void handleExceptionAsync(ExceptionRecord exceptionRecord) {
        // TODO
    }

    @Override
    public CompensationResult compensate(ExceptionRecord exceptionRecord, 
                                   String compensationType, 
                                   java.math.BigDecimal compensationAmount) {
        return null;
    }

    @Override
    public void sendNotification(ExceptionRecord exceptionRecord, 
                          boolean notifyUser, 
                          boolean notifyAdmin) {
        // TODO
    }

    @Override
    public ExceptionRecord escalate(Long exceptionId, String reason) {
        return null;
    }

    @Override
    public ExceptionHandleResult resolve(Long exceptionId, 
                                   String solution, 
                                   Long handlerId, 
                                   String handlerName) {
        return null;
    }

    @Override
    public void close(Long exceptionId, String remark, Long handlerId) {
        // TODO
    }

    @Override
    public void assign(Long exceptionId, Long handlerId, String handlerName, String remark) {
        // TODO
    }

    @Override
    public Map<String, Object> getProcessProgress(Long exceptionId) {
        return Map.of();
    }

}