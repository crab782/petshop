package com.petshop.service.impl;

import com.petshop.dto.MessagePreferenceDTO;
import com.petshop.entity.MessagePreference;
import com.petshop.mapper.MessagePreferenceMapper;
import com.petshop.service.MessagePreferenceService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;

@Service
public class MessagePreferenceServiceImpl implements MessagePreferenceService {

    private final MessagePreferenceMapper preferenceMapper;

    public MessagePreferenceServiceImpl(MessagePreferenceMapper preferenceMapper) {
        this.preferenceMapper = preferenceMapper;
    }

    @Override
    public MessagePreferenceDTO getPreferenceByUserId(Long userId) {
        MessagePreference preference = preferenceMapper.findByUserId(userId);
        if (preference == null) {
            return getDefaultPreference(userId);
        }
        return toDTO(preference);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MessagePreferenceDTO createOrUpdatePreference(MessagePreferenceDTO dto) {
        MessagePreference existing = preferenceMapper.findByUserId(dto.getUserId());
        
        if (existing == null) {
            MessagePreference preference = new MessagePreference();
            BeanUtils.copyProperties(dto, preference);
            preferenceMapper.insert(preference);
            return toDTO(preference);
        } else {
            BeanUtils.copyProperties(dto, existing, "id", "userId", "createdAt");
            preferenceMapper.updateById(existing);
            return toDTO(existing);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MessagePreferenceDTO updateChannels(Long userId, String channels) {
        MessagePreference preference = preferenceMapper.findByUserId(userId);
        if (preference == null) {
            preference = createDefaultPreference(userId);
            preferenceMapper.insert(preference);
        } else {
            preference.setChannels(channels);
            preferenceMapper.updateById(preference);
        }
        return toDTO(preference);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MessagePreferenceDTO updateTypes(Long userId, String types) {
        MessagePreference preference = preferenceMapper.findByUserId(userId);
        if (preference == null) {
            preference = createDefaultPreference(userId);
            preferenceMapper.insert(preference);
        } else {
            preference.setTypes(types);
            preferenceMapper.updateById(preference);
        }
        return toDTO(preference);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MessagePreferenceDTO updateQuietMode(Long userId, String quietModeStart, String quietModeEnd) {
        MessagePreference preference = preferenceMapper.findByUserId(userId);
        if (preference == null) {
            preference = createDefaultPreference(userId);
            preferenceMapper.insert(preference);
        } else {
            preference.setQuietModeStart(quietModeStart);
            preference.setQuietModeEnd(quietModeEnd);
            preferenceMapper.updateById(preference);
        }
        return toDTO(preference);
    }

    @Override
    public boolean isInQuietMode(Long userId) {
        MessagePreference preference = preferenceMapper.findByUserId(userId);
        if (preference == null || preference.getQuietModeStart() == null || preference.getQuietModeEnd() == null) {
            return false;
        }

        try {
            LocalTime now = LocalTime.now();
            LocalTime start = LocalTime.parse(preference.getQuietModeStart(), DateTimeFormatter.ofPattern("HH:mm"));
            LocalTime end = LocalTime.parse(preference.getQuietModeEnd(), DateTimeFormatter.ofPattern("HH:mm"));

            if (start.isBefore(end)) {
                return now.isAfter(start) && now.isBefore(end);
            } else {
                return now.isAfter(start) || now.isBefore(end);
            }
        } catch (Exception e) {
            return false;
        }
    }

    @Override
    public boolean isChannelEnabled(Long userId, String channel) {
        MessagePreference preference = preferenceMapper.findByUserId(userId);
        if (preference == null) {
            return true;
        }

        if ("email".equals(channel)) {
            return preference.getEmailEnabled() == null || preference.getEmailEnabled();
        } else if ("sms".equals(channel)) {
            return preference.getSmsEnabled() == null || preference.getSmsEnabled();
        } else if ("in_app".equals(channel)) {
            return preference.getInAppEnabled() == null || preference.getInAppEnabled();
        }

        return true;
    }

    @Override
    public boolean isTypeEnabled(Long userId, String type) {
        MessagePreference preference = preferenceMapper.findByUserId(userId);
        if (preference == null || preference.getTypes() == null || preference.getTypes().isEmpty()) {
            return true;
        }

        return preference.getTypes().contains(type);
    }

    private MessagePreferenceDTO getDefaultPreference(Long userId) {
        return MessagePreferenceDTO.builder()
                .userId(userId)
                .channels("in_app,email,sms")
                .types("system,order,payment,appointment,promotion,reminder,marketing")
                .emailEnabled(true)
                .smsEnabled(true)
                .inAppEnabled(true)
                .build();
    }

    private MessagePreference createDefaultPreference(Long userId) {
        return MessagePreference.builder()
                .userId(userId)
                .channels("in_app,email,sms")
                .types("system,order,payment,appointment,promotion,reminder,marketing")
                .emailEnabled(true)
                .smsEnabled(true)
                .inAppEnabled(true)
                .build();
    }

    private MessagePreferenceDTO toDTO(MessagePreference preference) {
        MessagePreferenceDTO dto = new MessagePreferenceDTO();
        BeanUtils.copyProperties(preference, dto);
        return dto;
    }
}
