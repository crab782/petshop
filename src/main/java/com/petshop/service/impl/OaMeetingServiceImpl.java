package com.petshop.service.impl;

import com.petshop.service.OaMeetingService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.OaMeetingDTO;
import com.petshop.dto.OaMeetingRequest;
import com.petshop.entity.OaMeeting;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class OaMeetingServiceImpl extends ServiceImpl<BaseMapper<OaMeeting>, OaMeeting> implements OaMeetingService {

    public OaMeetingServiceImpl() { super(); }

    @Override
    public Long createMeeting(OaMeetingRequest request, Long merchantId, Long userId) {
        return 0L;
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
        // TODO
    }

}