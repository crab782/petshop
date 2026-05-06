package com.petshop.service.impl.pms;

import com.petshop.service.impl.pms.PmsServiceExceptionServiceImpl;


import com.petshop.dto.ServiceExceptionHandleRequest;
import com.petshop.dto.ServiceExceptionRequest;
import com.petshop.entity.pms.PmsServiceException;
import com.petshop.service.pms.PmsServiceExceptionService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;
import org.springframework.data.domain.Pageable;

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
        return new Page<>();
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
        // TODO: implement
    }

    @Override
    public void autoDetectExceptions(Integer recordId, Integer merchantId) {
        // TODO: implement
    }

    @Override
    public List<PmsServiceException> getHighPriorityExceptions(Integer merchantId) {
        return List.of();
    }
}
