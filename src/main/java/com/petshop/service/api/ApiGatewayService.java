package com.petshop.service.api;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.api.ApiKey;
import com.petshop.entity.api.ApiPermission;

import java.util.List;

/**
 * API网关服务接口
 * 提供API密钥验证、权限验证、限流、日志记录等功能
 */
public interface ApiGatewayService extends IService<ApiKey> {

    /**
     * 验证API密钥
     *
     * @param accessKey Access Key
     * @param secretKey Secret Key
     * @return 验证成功返回ApiKey对象，失败返回null
     */
    ApiKey validateApiKey(String accessKey, String secretKey);

    /**
     * 验证API权限
     *
     * @param appId 应用ID
     * @param apiPath API路径
     * @param method HTTP方法
     * @return 有权限返回true，否则返回false
     */
    boolean validatePermission(Integer appId, String apiPath, String method);

    /**
     * 检查API限流
     *
     * @param accessKey Access Key
     * @param apiPath API路径
     * @return 未超限返回true，否则返回false
     */
    boolean checkRateLimit(String accessKey, String apiPath);

    /**
     * 记录API访问日志
     *
     * @param accessKey Access Key
     * @param apiPath API路径
     * @param method HTTP方法
     * @param statusCode HTTP状态码
     * @param responseTime 响应时间（毫秒）
     * @param ipAddress 客户端IP地址
     */
    void logApiAccess(String accessKey, String apiPath, String method, 
                      Integer statusCode, Long responseTime, String ipAddress);

    /**
     * 根据应用ID获取API密钥列表
     *
     * @param appId 应用ID
     * @return API密钥列表
     */
    List<ApiKey> getApiKeysByAppId(Integer appId);

    /**
     * 创建API密钥
     *
     * @param appId 应用ID
     * @param keyName 密钥名称
     * @return 创建的API密钥
     */
    ApiKey createApiKey(Integer appId, String keyName);

    /**
     * 禁用API密钥
     *
     * @param keyId 密钥ID
     * @return 操作是否成功
     */
    boolean disableApiKey(Integer keyId);

    /**
     * 启用API密钥
     *
     * @param keyId 密钥ID
     * @return 操作是否成功
     */
    boolean enableApiKey(Integer keyId);

    /**
     * 删除API密钥
     *
     * @param keyId 密钥ID
     * @return 操作是否成功
     */
    boolean deleteApiKey(Integer keyId);

    /**
     * 获取应用的API权限列表
     *
     * @param appId 应用ID
     * @return API权限列表
     */
    List<ApiPermission> getPermissionsByAppId(Integer appId);

    /**
     * 授予API权限
     *
     * @param appId 应用ID
     * @param apiPath API路径
     * @param apiName API名称
     * @param permissionType 权限类型
     * @return 创建的权限对象
     */
    ApiPermission grantPermission(Integer appId, String apiPath, String apiName, String permissionType);

    /**
     * 撤销API权限
     *
     * @param permissionId 权限ID
     * @return 操作是否成功
     */
    boolean revokePermission(Integer permissionId);

    /**
     * 更新API密钥最后使用时间
     *
     * @param accessKey Access Key
     */
    void updateLastUsedTime(String accessKey);

    /**
     * 检查API密钥是否过期
     *
     * @param accessKey Access Key
     * @return 已过期返回true，否则返回false
     */
    boolean isApiKeyExpired(String accessKey);

    /**
     * 获取API访问统计
     *
     * @param appId 应用ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 统计数据
     */
    Object getApiAccessStats(Integer appId, String startTime, String endTime);
}
