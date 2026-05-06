package com.petshop.service.impl;

import com.petshop.service.impl.MessagePreferenceServiceImpl;


import com.petshop.dto.MessagePreferenceDTO;
import com.petshop.service.MessagePreferenceService;


import org.springframework.stereotype.Service;

@Service
public class MessagePreferenceServiceImpl implements MessagePreferenceService {

    @Override
    public MessagePreferenceDTO getPreferenceByUserId(Long userId) {
        return null;
    }

    @Override
    public MessagePreferenceDTO createOrUpdatePreference(MessagePreferenceDTO preference) {
        return null;
    }

    @Override
    public MessagePreferenceDTO updateChannels(Long userId, String channels) {
        return null;
    }

    @Override
    public MessagePreferenceDTO updateTypes(Long userId, String types) {
        return null;
    }

    @Override
    public MessagePreferenceDTO updateQuietMode(Long userId, String quietModeStart, String quietModeEnd) {
        return null;
    }

    @Override
    public boolean isInQuietMode(Long userId) {
        return false;
    }

    @Override
    public boolean isChannelEnabled(Long userId, String channel) {
        return false;
    }

    @Override
    public boolean isTypeEnabled(Long userId, String type) {
        return false;
    }
}
