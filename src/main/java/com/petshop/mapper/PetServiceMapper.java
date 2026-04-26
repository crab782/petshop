package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.PetService;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface PetServiceMapper extends BaseMapper<PetService> {

    /**
     * 根据 ID 查询服务，同时加载商家信息
     *
     * @param id 服务 ID
     * @return 包含商家信息的服务对象
     */
    PetService selectByIdWithMerchant(@Param("id") Integer id);
}
