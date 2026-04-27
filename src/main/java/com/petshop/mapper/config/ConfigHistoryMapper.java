package com.petshop.mapper.config;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.config.ConfigHistory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 配置历史 Mapper 接口
 * 用于管理配置变更历史记录
 */
@Mapper
public interface ConfigHistoryMapper extends BaseMapper<ConfigHistory> {

    /**
     * 根据配置 ID 查询变更历史
     * @param configId 配置 ID
     * @return 变更历史列表
     */
    @Select("SELECT * FROM config_history WHERE config_id = #{configId} ORDER BY changed_at DESC")
    List<ConfigHistory> selectByConfigId(@Param("configId") Integer configId);

    /**
     * 根据配置键查询变更历史
     * @param configKey 配置键
     * @return 变更历史列表
     */
    @Select("SELECT * FROM config_history WHERE config_key = #{configKey} ORDER BY changed_at DESC")
    List<ConfigHistory> selectByConfigKey(@Param("configKey") String configKey);

    /**
     * 根据变更类型查询变更历史
     * @param changeType 变更类型
     * @return 变更历史列表
     */
    @Select("SELECT * FROM config_history WHERE change_type = #{changeType} ORDER BY changed_at DESC")
    List<ConfigHistory> selectByChangeType(@Param("changeType") String changeType);

    /**
     * 根据变更人查询变更历史
     * @param changedBy 变更人 ID
     * @return 变更历史列表
     */
    @Select("SELECT * FROM config_history WHERE changed_by = #{changedBy} ORDER BY changed_at DESC")
    List<ConfigHistory> selectByChangedBy(@Param("changedBy") Integer changedBy);

    /**
     * 查询指定时间范围内的变更历史
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 变更历史列表
     */
    @Select("<script>" +
            "SELECT * FROM config_history " +
            "WHERE changed_at BETWEEN #{startTime} AND #{endTime} " +
            "ORDER BY changed_at DESC" +
            "</script>")
    List<ConfigHistory> selectByTimeRange(@Param("startTime") LocalDateTime startTime,
                                           @Param("endTime") LocalDateTime endTime);

    /**
     * 根据配置 ID 查询最新一条变更历史
     * @param configId 配置 ID
     * @return 变更历史
     */
    @Select("SELECT * FROM config_history WHERE config_id = #{configId} ORDER BY changed_at DESC LIMIT 1")
    ConfigHistory selectLatestByConfigId(@Param("configId") Integer configId);

    /**
     * 根据配置 ID 和版本号查询变更历史
     * @param configId 配置 ID
     * @param version 版本号
     * @return 变更历史
     */
    @Select("SELECT * FROM config_history WHERE config_id = #{configId} AND version = #{version}")
    ConfigHistory selectByConfigIdAndVersion(@Param("configId") Integer configId,
                                              @Param("version") Integer version);

    /**
     * 根据审核 ID 查询变更历史
     * @param auditId 审核 ID
     * @return 变更历史
     */
    @Select("SELECT * FROM config_history WHERE audit_id = #{auditId}")
    ConfigHistory selectByAuditId(@Param("auditId") Integer auditId);

    /**
     * 查询配置 ID 的最大版本号
     * @param configId 配置 ID
     * @return 最大版本号
     */
    @Select("SELECT MAX(version) FROM config_history WHERE config_id = #{configId}")
    Integer selectMaxVersionByConfigId(@Param("configId") Integer configId);
}
