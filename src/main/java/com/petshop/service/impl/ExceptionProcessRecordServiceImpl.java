package com.petshop.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.exception.ExceptionProcessRecord;
import com.petshop.mapper.ExceptionProcessRecordMapper;
import com.petshop.service.ExceptionProcessRecordService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 异常处理记录服务实现类
 */
@Slf4j
@Service
public class ExceptionProcessRecordServiceImpl extends ServiceImpl<ExceptionProcessRecordMapper, ExceptionProcessRecord>
        implements ExceptionProcessRecordService {
    
    @Autowired
    private ExceptionProcessRecordMapper processRecordMapper;
    
    @Override
    public ExceptionProcessRecord recordProcess(Long exceptionId, 
                                                  String operationType, 
                                                  String remark,
                                                  Long operatorId) {
        ExceptionProcessRecord record = new ExceptionProcessRecord();
        record.setExceptionId(exceptionId);
        record.setOperationType(operationType);
        record.setOperationRemark(remark);
        record.setOperatorId(operatorId);
        record.setOperationTime(LocalDateTime.now());
        
        save(record);
        return record;
    }
    
    @Override
    public List<ExceptionProcessRecord> getProcessHistory(Long exceptionId) {
        return processRecordMapper.selectByExceptionId(exceptionId);
    }
}
