package com.petshop.service.impl;

import com.petshop.service.ExceptionProcessRecordService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.exception.ExceptionProcessRecord;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class ExceptionProcessRecordServiceImpl extends ServiceImpl<BaseMapper<ExceptionProcessRecord>, ExceptionProcessRecord> implements ExceptionProcessRecordService {

    public ExceptionProcessRecordServiceImpl() { super(); }

    @Override
    public ExceptionProcessRecord recordProcess(Long exceptionId, 
                                          String operationType, 
                                          String remark,
                                          Long operatorId) {
        return null;
    }

    @Override
    public List<ExceptionProcessRecord> getProcessHistory(Long exceptionId) {
        return List.of();
    }

}