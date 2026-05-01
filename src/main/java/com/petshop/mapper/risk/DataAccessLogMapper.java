package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.DataAccessLog;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface DataAccessLogMapper extends BaseMapper<DataAccessLog> {
}
