package com.petshop.mapper.config;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.config.ConfigItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 配置项 Mapper 接口
 * 用于管理配置项数据
 */
@Mapper
public interface ConfigItemMapper extends BaseMapper<ConfigItem> {

    /**
     * 根据配置键查询配置项
     * @param configKey 配置键
     * @return 配置项
     */
    @Select("SELECT * FROM config_item WHERE config_key = #{configKey}")
    ConfigItem selectByConfigKey(@Param("configKey") String configKey);

    /**
     * 根据配置分组查询配置项列表
     * @param configGroup 配置分组
     * @return 配置项列表
     */
    @Select("SELECT * FROM config_item WHERE config_group = #{configGroup} ORDER BY sort_order ASC")
    List<ConfigItem> selectByConfigGroup(@Param("configGroup") String configGroup);

    /**
     * 查询所有启用的配置项
     * @return 配置项列表
     */
    @Select("SELECT * FROM config_item WHERE is_enabled = 1 ORDER BY config_group ASC, sort_order ASC")
    List<ConfigItem> selectAllEnabled();

    /**
     * 根据配置类型查询配置项列表
     * @param configType 配置类型
     * @return 配置项列表
     */
    @Select("SELECT * FROM config_item WHERE config_type = #{configType} ORDER BY sort_order ASC")
    List<ConfigItem> selectByConfigType(@Param("configType") String configType);

    /**
     * 查询需要审核的配置项
     * @return 配置项列表
     */
    @Select("SELECT * FROM config_item WHERE need_audit = 1 AND is_enabled = 1 ORDER BY sort_order ASC")
    List<ConfigItem> selectNeedAudit();

    /**
     * 查询只读配置项
     * @return 配置项列表
     */
    @Select("SELECT * FROM config_item WHERE is_readonly = 1 ORDER BY sort_order ASC")
    List<ConfigItem> selectReadonly();

    /**
     * 根据配置分组查询启用的配置项
     * @param configGroup 配置分组
     * @return 配置项列表
     */
    @Select("SELECT * FROM config_item WHERE config_group = #{configGroup} AND is_enabled = 1 ORDER BY sort_order ASC")
    List<ConfigItem> selectEnabledByGroup(@Param("configGroup") String configGroup);

    /**
     * 查询加密的配置项
     * @return 配置项列表
     */
    @Select("SELECT * FROM config_item WHERE is_encrypted = 1 ORDER BY sort_order ASC")
    List<ConfigItem> selectEncrypted();
}
