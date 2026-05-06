package com.petshop.service.impl.api;

import com.petshop.entity.api.ApiKey;
import com.petshop.service.impl.ApiKeyServiceImpl;


import com.petshop.dto.ApiKeyDTO;
import com.petshop.dto.api.ApiKeyCreateDTO;
import com.petshop.service.api.ApiKeyService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ApiKeyServiceImpl implements ApiKeyService {

    @Override
    public ApiKeyDTO createApiKey(ApiKeyCreateDTO dto) {
        return null;
    }

    @Override
    public ApiKeyDTO getApiKeyById(Integer keyId) {
        return null;
    }

    @Override
    public List<ApiKeyDTO> getApiKeysByAppId(Integer appId) {
        return List.of();
    }

    @Override
    public ApiKeyDTO updateApiKeyPermissions(Integer keyId, String ipWhitelist, Integer dailyLimit, Integer rateLimit) {
        return null;
    }

    @Override
    public ApiKeyDTO rotateApiKey(Integer keyId) {
        return null;
    }

    @Override
    public boolean revokeApiKey(Integer keyId) {
        return false;
    }

    @Override
    public boolean validateApiKey(String accessKey, String secretKey) {
        return false;
    }

    @Override
    public ApiKey getApiKeyByAccessKey(String accessKey) {
        return null;
    }
}
