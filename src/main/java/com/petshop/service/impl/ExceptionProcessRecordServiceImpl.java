package com.petshop.service.impl;

import com.petshop.entity.exception.ExceptionProcessRecord;
import com.petshop.service.impl.ExceptionProcessRecordServiceImpl;


import com.petshop.service.ExceptionProcessRecordService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ExceptionProcessRecordServiceImpl implements ExceptionProcessRecordService {

    @Override
    public ExceptionProcessRecord recordProcess(Long exceptionId, String operationType, String remark, Long operatorId) {
        return null;
    }

    @Override
    public List<ExceptionProcessRecord> getProcessHistory(Long exceptionId) {
        return List.of();
    }
}
