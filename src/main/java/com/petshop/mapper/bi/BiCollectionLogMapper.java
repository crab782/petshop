package com.petshop.mapper.bi;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.bi.BiCollectionLog;
import org.apache.ibatis.annotations.Mapper;

/**
 * BI 数据采集日志 Mapper 接口
 * 用于操作 BI 数据采集日志表
 */
@Mapper
public interface BiCollectionLogMapper extends BaseMapper<BiCollectionLog> {

}
