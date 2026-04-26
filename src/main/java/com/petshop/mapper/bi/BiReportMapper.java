package com.petshop.mapper.bi;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.bi.BiReport;
import org.apache.ibatis.annotations.Mapper;

/**
 * BI 报表 Mapper 接口
 * 用于操作 BI 报表表
 */
@Mapper
public interface BiReportMapper extends BaseMapper<BiReport> {

}
