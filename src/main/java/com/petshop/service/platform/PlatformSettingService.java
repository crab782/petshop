package com.petshop.service.platform;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.PlatformSettingRequest;
import com.petshop.dto.PlatformSettingResponse;
import com.petshop.entity.PlatformSetting;
import com.petshop.mapper.PlatformSettingMapper;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PlatformSettingService {

    @Autowired
    private PlatformSettingMapper platformSettingMapper;

    public List<PlatformSettingResponse> getAllSettings() {
        List<PlatformSetting> settings = platformSettingMapper.selectList(null);
        return settings.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public PlatformSettingResponse getSettingById(Integer id) {
        PlatformSetting setting = platformSettingMapper.selectById(id);
        if (setting == null) {
            throw new RuntimeException("平台设置不存在，ID: " + id);
        }
        return convertToResponse(setting);
    }

    public PlatformSettingResponse getSettingByKey(String settingKey) {
        PlatformSetting setting = platformSettingMapper.selectBySettingKey(settingKey);
        if (setting == null) {
            throw new RuntimeException("平台设置不存在，Key: " + settingKey);
        }
        return convertToResponse(setting);
    }

    public List<PlatformSettingResponse> getSettingsByGroup(String settingGroup) {
        List<PlatformSetting> settings = platformSettingMapper.selectBySettingGroup(settingGroup);
        return settings.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public PlatformSettingResponse createSetting(PlatformSettingRequest request, Integer createdBy) {
        PlatformSetting existing = platformSettingMapper.selectBySettingKey(request.getSettingKey());
        if (existing != null) {
            throw new RuntimeException("设置键已存在：" + request.getSettingKey());
        }

        PlatformSetting setting = new PlatformSetting();
        BeanUtils.copyProperties(request, setting);
        setting.setCreatedBy(createdBy);
        setting.setCreatedAt(LocalDateTime.now());
        setting.setUpdatedAt(LocalDateTime.now());

        platformSettingMapper.insert(setting);
        return convertToResponse(setting);
    }

    @Transactional
    public PlatformSettingResponse updateSetting(Integer id, PlatformSettingRequest request, Integer updatedBy) {
        PlatformSetting existing = platformSettingMapper.selectById(id);
        if (existing == null) {
            throw new RuntimeException("平台设置不存在，ID: " + id);
        }

        if (!existing.getSettingKey().equals(request.getSettingKey())) {
            PlatformSetting duplicate = platformSettingMapper.selectBySettingKey(request.getSettingKey());
            if (duplicate != null) {
                throw new RuntimeException("设置键已存在：" + request.getSettingKey());
            }
        }

        BeanUtils.copyProperties(request, existing, "id", "createdBy", "createdAt");
        existing.setUpdatedAt(LocalDateTime.now());

        platformSettingMapper.updateById(existing);
        return convertToResponse(existing);
    }

    @Transactional
    public void deleteSetting(Integer id) {
        PlatformSetting setting = platformSettingMapper.selectById(id);
        if (setting == null) {
            throw new RuntimeException("平台设置不存在，ID: " + id);
        }
        platformSettingMapper.deleteById(id);
    }

    @Transactional
    public int batchDeleteSettings(List<Integer> ids) {
        int count = 0;
        for (Integer id : ids) {
            PlatformSetting setting = platformSettingMapper.selectById(id);
            if (setting != null) {
                platformSettingMapper.deleteById(id);
                count++;
            }
        }
        return count;
    }

    private PlatformSettingResponse convertToResponse(PlatformSetting setting) {
        PlatformSettingResponse response = new PlatformSettingResponse();
        BeanUtils.copyProperties(setting, response);
        return response;
    }
}
