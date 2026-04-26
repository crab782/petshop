package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.OaMeetingDTO;
import com.petshop.dto.OaMeetingRequest;
import com.petshop.entity.OaMeeting;
import com.petshop.entity.OaReminder;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.OaMeetingMapper;
import com.petshop.mapper.OaReminderMapper;
import com.petshop.service.OaMeetingService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Service
public class OaMeetingServiceImpl extends ServiceImpl<OaMeetingMapper, OaMeeting> implements OaMeetingService {

    private final OaReminderMapper reminderMapper;

    public OaMeetingServiceImpl(OaReminderMapper reminderMapper) {
        this.reminderMapper = reminderMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long createMeeting(OaMeetingRequest request, Long merchantId, Long userId) {
        OaMeeting meeting = new OaMeeting();
        BeanUtils.copyProperties(request, meeting);
        meeting.setMerchantId(merchantId);
        meeting.setCreatorId(userId);
        meeting.setStatus("scheduled");
        
        if (request.getParticipantIds() != null && !request.getParticipantIds().isEmpty()) {
            meeting.setParticipants(String.join(",", request.getParticipantIds().stream()
                .map(String::valueOf)
                .toArray(String[]::new)));
        }
        
        save(meeting);
        return meeting.getId();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateMeeting(Long meetingId, OaMeetingRequest request, Long userId) {
        OaMeeting meeting = getById(meetingId);
        if (meeting == null) {
            throw new BusinessException("会议不存在");
        }
        if (!userId.equals(meeting.getCreatorId())) {
            throw new BusinessException("只有创建人可以修改会议");
        }
        if ("cancelled".equals(meeting.getStatus())) {
            throw new BusinessException("已取消的会议不能修改");
        }
        
        BeanUtils.copyProperties(request, meeting);
        if (request.getParticipantIds() != null && !request.getParticipantIds().isEmpty()) {
            meeting.setParticipants(String.join(",", request.getParticipantIds().stream()
                .map(String::valueOf)
                .toArray(String[]::new)));
        }
        
        updateById(meeting);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean cancelMeeting(Long meetingId, Long userId) {
        OaMeeting meeting = getById(meetingId);
        if (meeting == null) {
            throw new BusinessException("会议不存在");
        }
        if (!userId.equals(meeting.getCreatorId())) {
            throw new BusinessException("只有创建人可以取消会议");
        }
        
        meeting.setStatus("cancelled");
        updateById(meeting);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean addMinutes(Long meetingId, String content, Long userId) {
        OaMeeting meeting = getById(meetingId);
        if (meeting == null) {
            throw new BusinessException("会议不存在");
        }
        
        String existingMinutes = meeting.getMinutes();
        if (existingMinutes == null || existingMinutes.isEmpty()) {
            meeting.setMinutes(content);
        } else {
            meeting.setMinutes(existingMinutes + "\n\n" + content);
        }
        updateById(meeting);
        return true;
    }

    @Override
    public List<OaMeetingDTO> getMyMeetings(Long merchantId, Long userId, String status) {
        List<OaMeeting> meetings = baseMapper.findByCreator(merchantId, userId);
        List<OaMeetingDTO> result = new ArrayList<>();
        
        for (OaMeeting meeting : meetings) {
            if (status == null || status.isEmpty() || status.equals(meeting.getStatus())) {
                OaMeetingDTO dto = new OaMeetingDTO();
                BeanUtils.copyProperties(meeting, dto);
                
                if (meeting.getParticipants() != null && !meeting.getParticipants().isEmpty()) {
                    List<Long> participantIds = Arrays.stream(meeting.getParticipants().split(","))
                        .map(Long::parseLong)
                        .toList();
                    dto.setParticipantIds(participantIds);
                }
                
                result.add(dto);
            }
        }
        
        return result;
    }

    @Override
    public List<OaMeetingDTO> getUpcomingMeetings(Long merchantId, Long userId) {
        List<OaMeeting> meetings = baseMapper.findUpcomingMeetings(merchantId, userId);
        List<OaMeetingDTO> result = new ArrayList<>();
        
        for (OaMeeting meeting : meetings) {
            OaMeetingDTO dto = new OaMeetingDTO();
            BeanUtils.copyProperties(meeting, dto);
            
            if (meeting.getParticipants() != null && !meeting.getParticipants().isEmpty()) {
                List<Long> participantIds = Arrays.stream(meeting.getParticipants().split(","))
                    .map(Long::parseLong)
                    .toList();
                dto.setParticipantIds(participantIds);
            }
            
            result.add(dto);
        }
        
        return result;
    }

    @Override
    public List<OaMeetingDTO> getMeetingsInRange(Long merchantId, Long userId, LocalDateTime startTime, LocalDateTime endTime) {
        List<OaMeeting> meetings = baseMapper.findInTimeRange(merchantId, userId, startTime, endTime);
        List<OaMeetingDTO> result = new ArrayList<>();
        
        for (OaMeeting meeting : meetings) {
            OaMeetingDTO dto = new OaMeetingDTO();
            BeanUtils.copyProperties(meeting, dto);
            
            if (meeting.getParticipants() != null && !meeting.getParticipants().isEmpty()) {
                List<Long> participantIds = Arrays.stream(meeting.getParticipants().split(","))
                    .map(Long::parseLong)
                    .toList();
                dto.setParticipantIds(participantIds);
            }
            
            result.add(dto);
        }
        
        return result;
    }

    @Override
    public OaMeetingDTO getMeetingDetail(Long meetingId, Long userId) {
        OaMeeting meeting = getById(meetingId);
        if (meeting == null) {
            throw new BusinessException("会议不存在");
        }
        
        OaMeetingDTO dto = new OaMeetingDTO();
        BeanUtils.copyProperties(meeting, dto);
        
        if (meeting.getParticipants() != null && !meeting.getParticipants().isEmpty()) {
            List<Long> participantIds = Arrays.stream(meeting.getParticipants().split(","))
                .map(Long::parseLong)
                .toList();
            dto.setParticipantIds(participantIds);
        }
        
        return dto;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void sendReminders() {
        List<OaMeeting> upcomingMeetings = list(new LambdaQueryWrapper<OaMeeting>()
            .eq(OaMeeting::getStatus, "scheduled")
            .ge(OaMeeting::getStartTime, LocalDateTime.now()));
        
        for (OaMeeting meeting : upcomingMeetings) {
            Duration duration = Duration.between(LocalDateTime.now(), meeting.getStartTime());
            
            if (duration.toHours() <= 24 && duration.toHours() >= 1) {
                List<Long> participantIds = new ArrayList<>();
                if (meeting.getParticipants() != null && !meeting.getParticipants().isEmpty()) {
                    participantIds = Arrays.stream(meeting.getParticipants().split(","))
                        .map(Long::parseLong)
                        .toList();
                }
                participantIds.add(meeting.getCreatorId());
                
                for (Long participantId : participantIds) {
                    OaReminder reminder = new OaReminder();
                    reminder.setUserId(participantId);
                    reminder.setReminderType("meeting");
                    reminder.setTitle("会议提醒");
                    reminder.setContent("您有一个会议即将开始：" + meeting.getTitle());
                    reminder.setRelatedId(meeting.getId());
                    reminder.setIsRead(false);
                    reminderMapper.insert(reminder);
                }
            }
        }
    }
}
