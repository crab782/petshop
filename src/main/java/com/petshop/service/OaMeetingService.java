package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.OaMeetingDTO;
import com.petshop.dto.OaMeetingRequest;
import com.petshop.entity.OaMeeting;

import java.time.LocalDateTime;
import java.util.List;

public interface OaMeetingService extends IService<OaMeeting> {
    
    Long createMeeting(OaMeetingRequest request, Long merchantId, Long userId);
    
    boolean updateMeeting(Long meetingId, OaMeetingRequest request, Long userId);
    
    boolean cancelMeeting(Long meetingId, Long userId);
    
    boolean addMinutes(Long meetingId, String content, Long userId);
    
    List<OaMeetingDTO> getMyMeetings(Long merchantId, Long userId, String status);
    
    List<OaMeetingDTO> getUpcomingMeetings(Long merchantId, Long userId);
    
    List<OaMeetingDTO> getMeetingsInRange(Long merchantId, Long userId, LocalDateTime startTime, LocalDateTime endTime);
    
    OaMeetingDTO getMeetingDetail(Long meetingId, Long userId);
    
    void sendReminders();
}
