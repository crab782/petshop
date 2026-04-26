package com.petshop.service.pms;

import com.petshop.dto.pms.AppointmentExceptionRequest;
import com.petshop.dto.pms.ExceptionInfoVO;
import com.petshop.entity.pms.PmsAppointmentException;

import java.util.List;

public interface PmsAppointmentExceptionService {
    
    List<ExceptionInfoVO> getExceptions(Integer merchantId, String status);
    
    ExceptionInfoVO getExceptionById(Integer merchantId, Integer id);
    
    PmsAppointmentException reportException(Integer merchantId, Integer appointmentId, AppointmentExceptionRequest request);
    
    void handleException(Integer merchantId, Integer exceptionId, String handleMethod, String handleResult);
    
    void closeException(Integer merchantId, Integer exceptionId);
}
