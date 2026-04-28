package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.workflow.WfProcessInstance;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface WfProcessInstanceMapper extends BaseMapper<WfProcessInstance> {
}
