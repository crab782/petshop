package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisMedicalRecordPermission;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * HIS 病历权限 Mapper 接口
 */
@Mapper
public interface HisMedicalRecordPermissionMapper extends BaseMapper<HisMedicalRecordPermission> {

    /**
     * 根据病历 ID 查询权限列表
     */
    List<HisMedicalRecordPermission> selectByMedicalRecordId(@Param("medicalRecordId") Long medicalRecordId);

    /**
     * 检查用户是否有权限
     */
    HisMedicalRecordPermission checkPermission(
        @Param("medicalRecordId") Long medicalRecordId,
        @Param("userId") Long userId,
        @Param("permissionType") String permissionType
    );

    /**
     * 撤销用户权限
     */
    int revokePermission(
        @Param("medicalRecordId") Long medicalRecordId,
        @Param("userId") Long userId
    );
}
