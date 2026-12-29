package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ConfigCenterDTO;
import com.petshop.dto.ConfigHistoryDTO;
import com.petshop.dto.ConfigItemRequest;
import com.petshop.dto.ConfigQueryRequest;
import com.petshop.entity.ConfigCenter;
import com.petshop.entity.ConfigHistory;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.ConfigCenterMapper;
import com.petshop.mapper.ConfigHistoryMapper;
import com.petshop.service.ConfigCenterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ConfigCenterServiceImpl implements ConfigCenterService {

    @Autowired
    private ConfigCenterMapper configCenterMapper;

    @Autowired
    private ConfigHistoryMapper configHistoryMapper;

    @Override
    @Transactional
    public ConfigCenterDTO createConfig(ConfigItemRequest request) {
        if (request == null || request.getConfigKey() == null || request.getConfigKey().isBlank()) {
            throw new BusinessException("配置键不能为空");
        }
        if (request.getConfigValue() == null || request.getConfigValue().isBlank()) {
            throw new BusinessException("配置值不能为空");
        }
        ConfigCenter existing = findByKey(request.getConfigKey());
        if (existing != null) {
            throw new BusinessException("配置键已存在：" + request.getConfigKey());
        }
        LocalDateTime now = LocalDateTime.now();
        ConfigCenter entity = new ConfigCenter();
        entity.setConfigKey(request.getConfigKey());
        entity.setConfigValue(request.getConfigValue());
        entity.setConfigType(request.getConfigType() == null ? "STRING" : request.getConfigType());
        entity.setDescription(request.getDescription());
        entity.setModule(request.getModule());
        entity.setStatus(request.getStatus() == null ? "enabled" : request.getStatus());
        entity.setVersion(1);
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);
        entity.setCreatedBy("admin");
        entity.setUpdatedBy("admin");
        configCenterMapper.insert(entity);
        addHistory(entity, null, entity.getConfigValue(), "CREATE", request.getChangeReason());
        return toDTO(entity);
    }

    @Override
    @Transactional
    public ConfigCenterDTO updateConfig(Long configId, ConfigItemRequest request) {
        ConfigCenter entity = requireConfig(configId);
        String oldValue = entity.getConfigValue();
        if (request != null) {
            if (request.getConfigKey() != null && !request.getConfigKey().isBlank()
                    && !request.getConfigKey().equals(entity.getConfigKey())) {
                ConfigCenter other = findByKey(request.getConfigKey());
                if (other != null && !other.getId().equals(configId)) {
                    throw new BusinessException("配置键已存在：" + request.getConfigKey());
                }
                entity.setConfigKey(request.getConfigKey());
            }
            if (request.getConfigValue() != null) {
                entity.setConfigValue(request.getConfigValue());
            }
            if (request.getConfigType() != null) {
                entity.setConfigType(request.getConfigType());
            }
            if (request.getDescription() != null) {
                entity.setDescription(request.getDescription());
            }
            if (request.getModule() != null) {
                entity.setModule(request.getModule());
            }
            if (request.getStatus() != null) {
                entity.setStatus(request.getStatus());
            }
        }
        entity.setVersion(entity.getVersion() == null ? 2 : entity.getVersion() + 1);
        entity.setUpdatedAt(LocalDateTime.now());
        entity.setUpdatedBy("admin");
        configCenterMapper.updateById(entity);
        addHistory(entity, oldValue, entity.getConfigValue(), "UPDATE",
                request == null ? null : request.getChangeReason());
        return toDTO(entity);
    }

    @Override
    public String getConfig(String configKey) {
        ConfigCenter entity = findByKey(configKey);
        if (entity == null || !isEnabled(entity)) {
            return null;
        }
        return entity.getConfigValue();
    }

    @Override
    public ConfigCenterDTO getConfigByKey(String configKey) {
        ConfigCenter entity = findByKey(configKey);
        return entity == null ? null : toDTO(entity);
    }

    @Override
    public ConfigCenterDTO getConfigById(Long configId) {
        ConfigCenter entity = configId == null ? null : configCenterMapper.selectById(configId);
        return entity == null ? null : toDTO(entity);
    }

    @Override
    public List<ConfigHistoryDTO> getConfigHistory(Long configId) {
        if (configId == null) {
            return List.of();
        }
        return configHistoryMapper.selectList(
                        new LambdaQueryWrapper<ConfigHistory>()
                                .eq(ConfigHistory::getConfigId, configId)
                                .orderByDesc(ConfigHistory::getId))
                .stream()
                .map(this::toHistoryDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public boolean deleteConfig(Long configId) {
        ConfigCenter entity = configId == null ? null : configCenterMapper.selectById(configId);
        if (entity == null) {
            return false;
        }
        configCenterMapper.deleteById(configId);
        addHistory(entity, entity.getConfigValue(), null, "DELETE", null);
        return true;
    }

    @Override
    public Page<ConfigCenterDTO> queryConfigs(ConfigQueryRequest request) {
        ConfigQueryRequest q = request == null ? new ConfigQueryRequest() : request;
        int pageNum = q.getPageNum() == null || q.getPageNum() < 1 ? 1 : q.getPageNum();
        int pageSize = q.getPageSize() == null || q.getPageSize() < 1 ? 10 : q.getPageSize();
        LambdaQueryWrapper<ConfigCenter> query = new LambdaQueryWrapper<>();
        if (q.getConfigKey() != null && !q.getConfigKey().isBlank()) {
            query.like(ConfigCenter::getConfigKey, q.getConfigKey());
        }
        if (q.getModule() != null && !q.getModule().isBlank()) {
            query.eq(ConfigCenter::getModule, q.getModule());
        }
        if (q.getStatus() != null && !q.getStatus().isBlank()) {
            query.eq(ConfigCenter::getStatus, q.getStatus());
        }
        if (q.getConfigType() != null && !q.getConfigType().isBlank()) {
            query.eq(ConfigCenter::getConfigType, q.getConfigType());
        }
        query.orderByDesc(ConfigCenter::getId);
        List<ConfigCenter> all = configCenterMapper.selectList(query);
        List<ConfigCenterDTO> records = all.stream()
                .skip((long) (pageNum - 1) * pageSize)
                .limit(pageSize)
                .map(this::toDTO)
                .collect(Collectors.toList());
        Page<ConfigCenterDTO> page = new Page<>(pageNum, pageSize, all.size());
        page.setRecords(records);
        return page;
    }

    @Override
    public List<ConfigCenterDTO> getConfigsByModule(String module) {
        List<ConfigCenter> list = configCenterMapper.selectList(
                new LambdaQueryWrapper<ConfigCenter>()
                        .eq(ConfigCenter::getModule, module)
                        .orderByDesc(ConfigCenter::getId));
        return list.stream().map(this::toDTO).collect(Collectors.toList());
    }

    private ConfigCenter findByKey(String key) {
        if (key == null || key.isBlank()) {
            return null;
        }
        List<ConfigCenter> list = configCenterMapper.selectList(
                new LambdaQueryWrapper<ConfigCenter>()
                        .eq(ConfigCenter::getConfigKey, key)
                        .orderByDesc(ConfigCenter::getId));
        return list.isEmpty() ? null : list.get(0);
    }

    private ConfigCenter requireConfig(Long id) {
        if (id == null) {
            throw new BusinessException("配置项ID不能为空");
        }
        ConfigCenter entity = configCenterMapper.selectById(id);
        if (entity == null) {
            throw new BusinessException("配置项不存在");
        }
        return entity;
    }

    private boolean isEnabled(ConfigCenter entity) {
        return entity.getStatus() == null || !"disabled".equalsIgnoreCase(entity.getStatus());
    }

    private void addHistory(ConfigCenter config, String oldValue, String newValue,
                            String changeType, String reason) {
        ConfigHistory history = new ConfigHistory();
        history.setConfigId(config.getId());
        history.setConfigKey(config.getConfigKey());
        history.setOldValue(oldValue);
        history.setNewValue(newValue);
        history.setChangeType(changeType);
        history.setChangeReason(reason);
        history.setCreatedAt(LocalDateTime.now());
        history.setCreatedBy("admin");
        configHistoryMapper.insert(history);
    }

    private ConfigCenterDTO toDTO(ConfigCenter e) {
        ConfigCenterDTO dto = new ConfigCenterDTO();
        dto.setId(e.getId());
        dto.setConfigKey(e.getConfigKey());
        dto.setConfigValue(e.getConfigValue());
        dto.setConfigType(e.getConfigType());
        dto.setDescription(e.getDescription());
        dto.setModule(e.getModule());
        dto.setStatus(e.getStatus());
        dto.setVersion(e.getVersion());
        dto.setCreatedAt(e.getCreatedAt());
        dto.setUpdatedAt(e.getUpdatedAt());
        dto.setCreatedBy(e.getCreatedBy());
        dto.setUpdatedBy(e.getUpdatedBy());
        return dto;
    }

    private ConfigHistoryDTO toHistoryDTO(ConfigHistory h) {
        ConfigHistoryDTO dto = new ConfigHistoryDTO();
        dto.setId(h.getId());
        dto.setConfigId(h.getConfigId());
        dto.setConfigKey(h.getConfigKey());
        dto.setOldValue(h.getOldValue());
        dto.setNewValue(h.getNewValue());
        dto.setChangeType(h.getChangeType());
        dto.setChangeReason(h.getChangeReason());
        dto.setCreatedAt(h.getCreatedAt());
        dto.setCreatedBy(h.getCreatedBy());
        return dto;
    }
}
