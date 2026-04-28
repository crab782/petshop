package com.petshop.service.api;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.api.ApiPermission;

import java.util.List;

/**
 * API 权限服务接口
 */
public interface ApiPermissionService extends IService<ApiPermission> {

    /**
     * 根据应用 ID 获取权限列表
     *
     * @param appId 应用 ID
     * @return 权限列表
     */
    List<ApiPermission> getPermissionsByAppId(Integer appId);

    /**
     * 授予 API 权限
     *
     * @param appId 应用 ID
     * @param apiPath API 路径
     * @param apiName API 名称
     * @param permissionType 权限类型
     * @return 权限实体
     */
    ApiPermission grantPermission(Integer appId, String apiPath, String apiName, String permissionType);

    /**
     * 撤销 API 权限
     *
     * @param permissionId 权限 ID
     * @return 操作是否成功
     */
    boolean revokePermission(Integer permissionId);

    /**
     * 检查应用是否有权限
     *
     * @param appId 应用 ID
     * @param apiPath API 路径
     * @return 有权限返回 true
     */
    boolean hasPermission(Integer appId, String apiPath);
}
