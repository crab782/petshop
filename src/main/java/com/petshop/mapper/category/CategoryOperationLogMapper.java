package com.petshop.mapper.category;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.category.CategoryOperationLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface CategoryOperationLogMapper extends BaseMapper<CategoryOperationLog> {

    List<CategoryOperationLog> selectByTargetId(@Param("targetType") String targetType, @Param("targetId") Integer targetId);

    List<CategoryOperationLog> selectByOperatorId(@Param("operatorType") String operatorType, @Param("operatorId") Integer operatorId);
}
