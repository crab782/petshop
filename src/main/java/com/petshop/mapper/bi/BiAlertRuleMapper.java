package com.petshop.mapper.bi;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.bi.BiAlertRule;
import org.apache.ibatis.annotations.Mapper;

/**
 * BI 告警规则 Mapper 接口
 * 用于操作 BI 告警规则表
 */
@Mapper
public interface BiAlertRuleMapper extends BaseMapper<BiAlertRule> {

}
