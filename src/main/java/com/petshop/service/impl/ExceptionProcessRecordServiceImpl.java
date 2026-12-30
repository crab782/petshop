package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.exception.ExceptionProcessRecord;
import com.petshop.mapper.ExceptionProcessRecordMapper;
import com.petshop.service.ExceptionProcessRecordService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ExceptionProcessRecordServiceImpl extends ServiceImpl<ExceptionProcessRecordMapper, ExceptionProcessRecord>
        implements ExceptionProcessRecordService {

    public ExceptionProcessRecordServiceImpl() {
        super();
    }

    @Override
    public ExceptionProcessRecord recordProcess(Long exceptionId,
                                                String operationType,
                                                String remark,
                                                Long operatorId) {
        if (exceptionId == null) {
            return null;
        }
        LocalDateTime now = LocalDateTime.now();
        ExceptionProcessRecord record = new ExceptionProcessRecord();
        record.setExceptionId(exceptionId);
        record.setOperationType(operationType);
        record.setOperationRemark(remark);
        record.setOperatorId(operatorId);
        record.setOperationTime(now);
        record.setCreateTime(now);
        record.setUpdateTime(now);
        record.setDeleted(0);
        baseMapper.insert(record);
        return record;
    }

    @Override
    public List<ExceptionProcessRecord> getProcessHistory(Long exceptionId) {
        if (exceptionId == null) {
            return List.of();
        }
        return baseMapper.selectList(new LambdaQueryWrapper<ExceptionProcessRecord>()
                .eq(ExceptionProcessRecord::getExceptionId, exceptionId)
                .orderByAsc(ExceptionProcessRecord::getOperationTime)
                .orderByAsc(ExceptionProcessRecord::getId));
    }
}
