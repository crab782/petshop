package com.petshop.mapper.bi;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.bi.BiCollectionTask;
import org.apache.ibatis.annotations.Mapper;

/**
 * BI 数据采集任务 Mapper 接口
 * 用于操作 BI 数据采集任务表
 */
@Mapper
public interface BiCollectionTaskMapper extends BaseMapper<BiCollectionTask> {

}
