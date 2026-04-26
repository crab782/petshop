package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsServiceCategory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 服务分类 Mapper 接口
 * 用于管理服务分类体系
 */
@Mapper
public interface PmsServiceCategoryMapper extends BaseMapper<PmsServiceCategory> {

    /**
     * 查询所有启用的分类
     * @return 分类列表
     */
    @Select("SELECT * FROM pms_service_category WHERE status = 1 ORDER BY sort ASC, id ASC")
    List<PmsServiceCategory> selectEnabledCategories();

    /**
     * 根据父 ID 查询子分类
     * @param parentId 父分类 ID
     * @return 子分类列表
     */
    @Select("SELECT * FROM pms_service_category WHERE parent_id = #{parentId} ORDER BY sort ASC")
    List<PmsServiceCategory> selectByParentId(@Param("parentId") Integer parentId);

    /**
     * 根据层级查询分类
     * @param level 层级
     * @return 分类列表
     */
    @Select("SELECT * FROM pms_service_category WHERE level = #{level} ORDER BY sort ASC, id ASC")
    List<PmsServiceCategory> selectByLevel(@Param("level") Integer level);

    /**
     * 查询分类树（递归查询）
     * @param parentId 父分类 ID，0 表示查询根分类
     * @return 分类列表
     */
    @Select("<script>" +
            "SELECT * FROM pms_service_category " +
            "WHERE parent_id = #{parentId} " +
            "ORDER BY sort ASC, id ASC" +
            "</script>")
    List<PmsServiceCategory> selectCategoryTree(@Param("parentId") Integer parentId);

    /**
     * 统计分类数量
     * @param status 状态
     * @return 分类数量
     */
    @Select("SELECT COUNT(*) FROM pms_service_category WHERE status = #{status}")
    Integer countByStatus(@Param("status") Integer status);

    /**
     * 根据编码查询分类
     * @param code 分类编码
     * @return 分类信息
     */
    @Select("SELECT * FROM pms_service_category WHERE code = #{code}")
    PmsServiceCategory selectByCode(@Param("code") String code);
}
