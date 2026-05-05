package com.petshop.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.exception.ExceptionProcessRecord;
import com.petshop.mapper.ExceptionProcessRecordMapper;
import com.petshop.service.ExceptionProcessRecordService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ExceptionProcessRecordServiceImpl extends ServiceImpl<ExceptionProcessRecordMapper, ExceptionProcessRecord> implements ExceptionProcessRecordService {
    
    @Override
    public ExceptionProcessRecord recordProcess(Long exceptionId, String operationType, String remark, Long operatorId) {
        ExceptionProcessRecord record = new ExceptionProcessRecord();
        record.setExceptionId(exceptionId);
        record.setOperationType(operationType);
        record.setOperationRemark(remark);
        record.setOperatorId(operatorId);
        save(record);
        return record;
    }
    
    @Override
    public List<ExceptionProcessRecord> getProcessHistory(Long exceptionId) {
        return List.of();
    }
}
