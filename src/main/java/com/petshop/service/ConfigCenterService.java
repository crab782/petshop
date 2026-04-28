package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ConfigCenterDTO;
import com.petshop.dto.ConfigHistoryDTO;
import com.petshop.dto.ConfigItemRequest;
import com.petshop.dto.ConfigQueryRequest;

import java.util.List;

public interface ConfigCenterService {
    
    ConfigCenterDTO createConfig(ConfigItemRequest request);
    
    ConfigCenterDTO updateConfig(Long configId, ConfigItemRequest request);
    
    String getConfig(String configKey);
    
    ConfigCenterDTO getConfigByKey(String configKey);
    
    ConfigCenterDTO getConfigById(Long configId);
    
    List<ConfigHistoryDTO> getConfigHistory(Long configId);
    
    boolean deleteConfig(Long configId);
    
    Page<ConfigCenterDTO> queryConfigs(ConfigQueryRequest request);
    
    List<ConfigCenterDTO> getConfigsByModule(String module);
}
