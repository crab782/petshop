package com.petshop.service;

import com.petshop.dto.MessagePreferenceDTO;

public interface MessagePreferenceService {
    MessagePreferenceDTO getPreferenceByUserId(Long userId);
    MessagePreferenceDTO createOrUpdatePreference(MessagePreferenceDTO preference);
    MessagePreferenceDTO updateChannels(Long userId, String channels);
    MessagePreferenceDTO updateTypes(Long userId, String types);
    MessagePreferenceDTO updateQuietMode(Long userId, String quietModeStart, String quietModeEnd);
    boolean isInQuietMode(Long userId);
    boolean isChannelEnabled(Long userId, String channel);
    boolean isTypeEnabled(Long userId, String type);
}
