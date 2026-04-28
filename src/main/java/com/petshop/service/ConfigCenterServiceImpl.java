package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ConfigCenterDTO;
import com.petshop.dto.ConfigHistoryDTO;
import com.petshop.dto.ConfigItemRequest;
import com.petshop.dto.ConfigQueryRequest;
import com.petshop.entity.ConfigCenter;
import com.petshop.entity.ConfigHistory;
import com.petshop.mapper.ConfigCenterMapper;
import com.petshop.mapper.ConfigHistoryMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class ConfigCenterServiceImpl implements ConfigCenterService {

    @Autowired
    private ConfigCenterMapper configCenterMapper;

    @Autowired
    private ConfigHistoryMapper configHistoryMapper;

    @Override
    @Transactional
    public ConfigCenterDTO createConfig(ConfigItemRequest request) {
        LambdaQueryWrapper<ConfigCenter> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ConfigCenter::getConfigKey, request.getConfigKey());
        ConfigCenter existing = configCenterMapper.selectOne(wrapper);
        if (existing != null) {
            throw new RuntimeException("配置键已存在: " + request.getConfigKey());
        }

        ConfigCenter config = new ConfigCenter();
        config.setConfigKey(request.getConfigKey());
        config.setConfigValue(request.getConfigValue());
        config.setConfigType(StringUtils.hasText(request.getConfigType()) ? request.getConfigType() : "string");
        config.setDescription(request.getDescription());
        config.setModule(request.getModule());
        config.setStatus(StringUtils.hasText(request.getStatus()) ? request.getStatus() : "active");
        config.setVersion(1);
        config.setCreatedAt(LocalDateTime.now());
        config.setUpdatedAt(LocalDateTime.now());

        configCenterMapper.insert(config);

        ConfigHistory history = new ConfigHistory();
        history.setConfigId(config.getId());
        history.setConfigKey(config.getConfigKey());
        history.setOldValue(null);
        history.setNewValue(config.getConfigValue());
        history.setChangeType("CREATE");
        history.setChangeReason(request.getChangeReason());
        history.setCreatedAt(LocalDateTime.now());
        configHistoryMapper.insert(history);

        return convertToDTO(config);
    }

    @Override
    @Transactional
    public ConfigCenterDTO updateConfig(Long configId, ConfigItemRequest request) {
        ConfigCenter config = configCenterMapper.selectById(configId);
        if (config == null) {
            throw new RuntimeException("配置项不存在: " + configId);
        }

        String oldValue = config.getConfigValue();

        config.setConfigValue(request.getConfigValue());
        if (StringUtils.hasText(request.getConfigType())) {
            config.setConfigType(request.getConfigType());
        }
        if (StringUtils.hasText(request.getDescription())) {
            config.setDescription(request.getDescription());
        }
        if (StringUtils.hasText(request.getModule())) {
            config.setModule(request.getModule());
        }
        if (StringUtils.hasText(request.getStatus())) {
            config.setStatus(request.getStatus());
        }
        config.setVersion(config.getVersion() + 1);
        config.setUpdatedAt(LocalDateTime.now());

        configCenterMapper.updateById(config);

        ConfigHistory history = new ConfigHistory();
        history.setConfigId(config.getId());
        history.setConfigKey(config.getConfigKey());
        history.setOldValue(oldValue);
        history.setNewValue(config.getConfigValue());
        history.setChangeType("UPDATE");
        history.setChangeReason(request.getChangeReason());
        history.setCreatedAt(LocalDateTime.now());
        configHistoryMapper.insert(history);

        return convertToDTO(config);
    }

    @Override
    public String getConfig(String configKey) {
        LambdaQueryWrapper<ConfigCenter> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ConfigCenter::getConfigKey, configKey)
               .eq(ConfigCenter::getStatus, "active");
        ConfigCenter config = configCenterMapper.selectOne(wrapper);
        return config != null ? config.getConfigValue() : null;
    }

    @Override
    public ConfigCenterDTO getConfigByKey(String configKey) {
        LambdaQueryWrapper<ConfigCenter> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ConfigCenter::getConfigKey, configKey);
        ConfigCenter config = configCenterMapper.selectOne(wrapper);
        return config != null ? convertToDTO(config) : null;
    }

    @Override
    public ConfigCenterDTO getConfigById(Long configId) {
        ConfigCenter config = configCenterMapper.selectById(configId);
        return config != null ? convertToDTO(config) : null;
    }

    @Override
    public List<ConfigHistoryDTO> getConfigHistory(Long configId) {
        LambdaQueryWrapper<ConfigHistory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ConfigHistory::getConfigId, configId)
               .orderByDesc(ConfigHistory::getCreatedAt);
        List<ConfigHistory> histories = configHistoryMapper.selectList(wrapper);
        return histories.stream()
                .map(this::convertHistoryToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public boolean deleteConfig(Long configId) {
        ConfigCenter config = configCenterMapper.selectById(configId);
        if (config == null) {
            return false;
        }

        ConfigHistory history = new ConfigHistory();
        history.setConfigId(config.getId());
        history.setConfigKey(config.getConfigKey());
        history.setOldValue(config.getConfigValue());
        history.setNewValue(null);
        history.setChangeType("DELETE");
        history.setChangeReason("删除配置项");
        history.setCreatedAt(LocalDateTime.now());
        configHistoryMapper.insert(history);

        return configCenterMapper.deleteById(configId) > 0;
    }

    @Override
    public Page<ConfigCenterDTO> queryConfigs(ConfigQueryRequest request) {
        Page<ConfigCenter> page = new Page<>(request.getPageNum(), request.getPageSize());
        LambdaQueryWrapper<ConfigCenter> wrapper = new LambdaQueryWrapper<>();
        
        if (StringUtils.hasText(request.getConfigKey())) {
            wrapper.like(ConfigCenter::getConfigKey, request.getConfigKey());
        }
        if (StringUtils.hasText(request.getModule())) {
            wrapper.eq(ConfigCenter::getModule, request.getModule());
        }
        if (StringUtils.hasText(request.getStatus())) {
            wrapper.eq(ConfigCenter::getStatus, request.getStatus());
        }
        if (StringUtils.hasText(request.getConfigType())) {
            wrapper.eq(ConfigCenter::getConfigType, request.getConfigType());
        }
        wrapper.orderByDesc(ConfigCenter::getUpdatedAt);

        Page<ConfigCenter> result = configCenterMapper.selectPage(page, wrapper);
        
        Page<ConfigCenterDTO> dtoPage = new Page<>();
        dtoPage.setCurrent(result.getCurrent());
        dtoPage.setSize(result.getSize());
        dtoPage.setTotal(result.getTotal());
        dtoPage.setRecords(result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList()));
        
        return dtoPage;
    }

    @Override
    public List<ConfigCenterDTO> getConfigsByModule(String module) {
        LambdaQueryWrapper<ConfigCenter> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ConfigCenter::getModule, module)
               .eq(ConfigCenter::getStatus, "active")
               .orderByAsc(ConfigCenter::getConfigKey);
        List<ConfigCenter> configs = configCenterMapper.selectList(wrapper);
        return configs.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private ConfigCenterDTO convertToDTO(ConfigCenter config) {
        ConfigCenterDTO dto = new ConfigCenterDTO();
        BeanUtils.copyProperties(config, dto);
        return dto;
    }

    private ConfigHistoryDTO convertHistoryToDTO(ConfigHistory history) {
        ConfigHistoryDTO dto = new ConfigHistoryDTO();
        BeanUtils.copyProperties(history, dto);
        return dto;
    }
}
