package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskContent;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;

/**
 * 内容风控 Mapper 接口
 * 用于平台内容审核和风险控制
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "内容风控 Mapper", description = "用于平台内容审核和风险控制")
public interface RiskContentMapper extends BaseMapper<RiskContent> {
}
