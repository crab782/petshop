package com.petshop.service.api;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.api.ApiKeyCreateDTO;
import com.petshop.dto.api.ApiKeyDTO;
import com.petshop.entity.api.ApiKey;

import java.util.List;

/**
 * API 密钥服务接口
 */
public interface ApiKeyService extends IService<ApiKey> {

    /**
     * 创建 API 密钥
     *
     * @param dto 创建请求
     * @return API 密钥 DTO（包含明文密钥）
     */
    ApiKeyDTO createApiKey(ApiKeyCreateDTO dto);

    /**
     * 根据 ID 获取 API 密钥
     *
     * @param keyId 密钥 ID
     * @return API 密钥 DTO
     */
    ApiKeyDTO getApiKeyById(Integer keyId);

    /**
     * 根据应用 ID 获取 API 密钥列表
     *
     * @param appId 应用 ID
     * @return API 密钥列表
     */
    List<ApiKeyDTO> getApiKeysByAppId(Integer appId);

    /**
     * 更新 API 密钥权限
     *
     * @param keyId 密钥 ID
     * @param ipWhitelist IP 白名单
     * @param dailyLimit 每日限制
     * @param rateLimit 限流值
     * @return API 密钥 DTO
     */
    ApiKeyDTO updateApiKeyPermissions(Integer keyId, String ipWhitelist, Integer dailyLimit, Integer rateLimit);

    /**
     * 轮换 API 密钥
     *
     * @param keyId 密钥 ID
     * @return API 密钥 DTO（包含新密钥）
     */
    ApiKeyDTO rotateApiKey(Integer keyId);

    /**
     * 撤销 API 密钥
     *
     * @param keyId 密钥 ID
     * @return 操作是否成功
     */
    boolean revokeApiKey(Integer keyId);

    /**
     * 验证 API 密钥
     *
     * @param accessKey Access Key
     * @param secretKey Secret Key
     * @return 验证是否成功
     */
    boolean validateApiKey(String accessKey, String secretKey);

    /**
     * 根据 Access Key 获取 API 密钥
     *
     * @param accessKey Access Key
     * @return API 密钥实体
     */
    ApiKey getApiKeyByAccessKey(String accessKey);
}
