package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsServiceExceptionService;
import com.petshop.entity.pms.PmsServiceException;
import com.petshop.dto.ServiceExceptionRequest;
import com.petshop.dto.ServiceExceptionHandleRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PmsServiceExceptionServiceImpl implements PmsServiceExceptionService {

    @Override
    public PmsServiceException report(ServiceExceptionRequest request, Integer reporterId, Integer merchantId) {
        return null;
    }

    @Override
    public PmsServiceException getById(Integer id, Integer merchantId) {
        return null;
    }

    @Override
    public Page<PmsServiceException> list(Integer merchantId, String exceptionType, String severityLevel, String status, Pageable pageable) {
        return null;
    }

    @Override
    public List<PmsServiceException> listByRecordId(Integer recordId, Integer merchantId) {
        return List.of();
    }

    @Override
    public PmsServiceException handle(Integer id, ServiceExceptionHandleRequest request, Integer merchantId) {
        return null;
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        // TODO
    }

    @Override
    public void autoDetectExceptions(Integer recordId, Integer merchantId) {
        // TODO
    }

    @Override
    public List<PmsServiceException> getHighPriorityExceptions(Integer merchantId) {
        return List.of();
    }

}