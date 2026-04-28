package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.PetService;
import org.apache.ibatis.annotations.Mapper;

/**
 * 服务 Mapper 接口
 */
@Mapper
public interface ServiceMapper extends BaseMapper<PetService> {
}
