package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiKeyCreateRequest;
import com.petshop.dto.ApiKeyDTO;
import com.petshop.dto.ApiKeyPermissionUpdateRequest;
import com.petshop.entity.ApiKey;

import java.util.List;

public interface ApiKeyService extends IService<ApiKey> {

    ApiKeyDTO createApiKey(ApiKeyCreateRequest request);

    ApiKeyDTO getApiKeyById(Long keyId);

    List<ApiKeyDTO> getApiKeysByApplicationId(Long applicationId);

    ApiKeyDTO updateApiKeyPermissions(Long keyId, ApiKeyPermissionUpdateRequest request);

    ApiKeyDTO rotateApiKey(Long keyId);

    boolean revokeApiKey(Long keyId);

    boolean validateApiKey(String accessKey, String secretKey);
}
