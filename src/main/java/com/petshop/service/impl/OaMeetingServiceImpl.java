package com.petshop.service.impl;

import com.petshop.service.impl.OaMeetingServiceImpl;


import com.petshop.dto.OaMeetingDTO;
import com.petshop.dto.OaMeetingRequest;
import com.petshop.service.OaMeetingService;


import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OaMeetingServiceImpl implements OaMeetingService {

    @Override
    public Long createMeeting(OaMeetingRequest request, Long merchantId, Long userId) {
        return 0;
    }

    @Override
    public boolean updateMeeting(Long meetingId, OaMeetingRequest request, Long userId) {
        return false;
    }

    @Override
    public boolean cancelMeeting(Long meetingId, Long userId) {
        return false;
    }

    @Override
    public boolean addMinutes(Long meetingId, String content, Long userId) {
        return false;
    }

    @Override
    public boolean checkIn(Long meetingId, Long userId) {
        return false;
    }

    @Override
    public List<OaMeetingDTO> getMyMeetings(Long merchantId, Long userId, String status) {
        return List.of();
    }

    @Override
    public List<OaMeetingDTO> getUpcomingMeetings(Long merchantId, Long userId) {
        return List.of();
    }

    @Override
    public List<OaMeetingDTO> getMeetingsInRange(Long merchantId, Long userId, LocalDateTime startTime, LocalDateTime endTime) {
        return List.of();
    }

    @Override
    public OaMeetingDTO getMeetingDetail(Long meetingId, Long userId) {
        return null;
    }

    @Override
    public boolean hasTimeConflict(Integer meetingRoomId, LocalDateTime startTime, LocalDateTime endTime, Long excludeMeetingId) {
        return false;
    }

    @Override
    public void sendReminders() {
        // TODO: implement
    }
}
