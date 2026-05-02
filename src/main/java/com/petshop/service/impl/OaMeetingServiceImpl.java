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
        // 检查时间冲突
        if (request.getMeetingRoomId() != null) {
            if (hasTimeConflict(request.getMeetingRoomId(), request.getStartTime(), request.getEndTime(), null)) {
                throw new BusinessException("该时间段会议室已被预订，请选择其他时间或会议室");
            }
        }
        
        OaMeeting meeting = new OaMeeting();
        BeanUtils.copyProperties(request, meeting);
        meeting.setCreatorId(userId.intValue());
        meeting.setStatus(1);
        
        if (request.getParticipantIds() != null && !request.getParticipantIds().isEmpty()) {
            meeting.setAttendeeIds(String.join(",", request.getParticipantIds().stream()
                .map(String::valueOf)
                .toArray(String[]::new)));
        }
        
        save(meeting);
        return meeting.getId().longValue();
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
        
        // 如果修改了会议室或时间，检查时间冲突
        if (request.getMeetingRoomId() != null) {
            if (hasTimeConflict(request.getMeetingRoomId(), request.getStartTime(), request.getEndTime(), meetingId)) {
                throw new BusinessException("该时间段会议室已被预订，请选择其他时间或会议室");
            }
        }
        
        BeanUtils.copyProperties(request, meeting);
        if (request.getParticipantIds() != null && !request.getParticipantIds().isEmpty()) {
            meeting.setAttendeeIds(String.join(",", request.getParticipantIds().stream()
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
        if (!userId.equals(meeting.getCreatorId().longValue())) {
            throw new BusinessException("只有创建人可以取消会议");
        }
        
        meeting.setStatus(3);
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
        
        String existingMinutes = meeting.getMeetingMinutes();
        if (existingMinutes == null || existingMinutes.isEmpty()) {
            meeting.setMeetingMinutes(content);
        } else {
            meeting.setMeetingMinutes(existingMinutes + "\n\n" + content);
        }
        updateById(meeting);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean checkIn(Long meetingId, Long userId) {
        OaMeeting meeting = getById(meetingId);
        if (meeting == null) {
            throw new BusinessException("会议不存在");
        }
        
        // 检查会议是否已开始
        if (meeting.getStartTime().isAfter(LocalDateTime.now())) {
            throw new BusinessException("会议尚未开始，无法签到");
        }
        
        // 检查会议是否已结束
        if (meeting.getEndTime().isBefore(LocalDateTime.now())) {
            throw new BusinessException("会议已结束，无法签到");
        }
        
        // 检查用户是否是参会人员
        boolean isParticipant = false;
        if (meeting.getAttendeeIds() != null && !meeting.getAttendeeIds().isEmpty()) {
            List<Integer> participantIds = Arrays.stream(meeting.getAttendeeIds().split(","))
                .map(Integer::parseInt)
                .toList();
            isParticipant = participantIds.contains(userId.intValue()) || userId.intValue() == meeting.getCreatorId();
        }
        
        if (!isParticipant) {
            throw new BusinessException("您不是该会议的参会人员，无法签到");
        }
        
        // 更新会议状态为进行中（如果当前状态是未开始）
        if (meeting.getStatus() == 0) {
            meeting.setStatus(1); // 进行中
        }
        
        updateById(meeting);
        return true;
    }

    @Override
    public boolean hasTimeConflict(Integer meetingRoomId, LocalDateTime startTime, LocalDateTime endTime, Long excludeMeetingId) {
        if (meetingRoomId == null || startTime == null || endTime == null) {
            return false;
        }
        
        if (startTime.isAfter(endTime) || startTime.isEqual(endTime)) {
            throw new BusinessException("开始时间必须早于结束时间");
        }
        
        // 查询在该时间段内已存在的会议
        LambdaQueryWrapper<OaMeeting> queryWrapper = new LambdaQueryWrapper<OaMeeting>()
                .eq(OaMeeting::getMeetingRoomId, meetingRoomId)
                .ne(excludeMeetingId != null, OaMeeting::getId, excludeMeetingId)
                .ne(OaMeeting::getStatus, "cancelled") // 排除已取消的会议
                .and(wrapper -> wrapper
                        .and(w -> w.le(OaMeeting::getStartTime, startTime).ge(OaMeeting::getEndTime, endTime)) // 完全包含
                        .or(w -> w.between(OaMeeting::getStartTime, startTime, endTime)) // 开始时间在范围内
                        .or(w -> w.between(OaMeeting::getEndTime, startTime, endTime)) // 结束时间在范围内
                        .or(w -> w.le(OaMeeting::getStartTime, startTime).ge(OaMeeting::getEndTime, endTime)) // 跨时间段
                );
        
        return count(queryWrapper) > 0;
    }

    @Override
    public List<OaMeetingDTO> getMyMeetings(Long merchantId, Long userId, String status) {
        List<OaMeeting> meetings = baseMapper.findByCreator(merchantId, userId);
        List<OaMeetingDTO> result = new ArrayList<>();
        
        for (OaMeeting meeting : meetings) {
            if (status == null || status.isEmpty() || String.valueOf(meeting.getStatus()).equals(status)) {
                OaMeetingDTO dto = new OaMeetingDTO();
                BeanUtils.copyProperties(meeting, dto);
                
                if (meeting.getAttendeeIds() != null && !meeting.getAttendeeIds().isEmpty()) {
                    List<Integer> participantIds = Arrays.stream(meeting.getAttendeeIds().split(","))
                        .map(Integer::parseInt)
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
            
            if (meeting.getAttendeeIds() != null && !meeting.getAttendeeIds().isEmpty()) {
                List<Integer> participantIds = Arrays.stream(meeting.getAttendeeIds().split(","))
                    .map(Integer::parseInt)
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
            
            if (meeting.getAttendeeIds() != null && !meeting.getAttendeeIds().isEmpty()) {
                List<Integer> participantIds = Arrays.stream(meeting.getAttendeeIds().split(","))
                    .map(Integer::parseInt)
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
        
        if (meeting.getAttendeeIds() != null && !meeting.getAttendeeIds().isEmpty()) {
            List<Integer> participantIds = Arrays.stream(meeting.getAttendeeIds().split(","))
                .map(Integer::parseInt)
                .toList();
            dto.setParticipantIds(participantIds);
        }
        
        return dto;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void sendReminders() {
        List<OaMeeting> upcomingMeetings = list(new LambdaQueryWrapper<OaMeeting>()
            .eq(OaMeeting::getStatus, 1)
            .ge(OaMeeting::getStartTime, LocalDateTime.now()));
        
        for (OaMeeting meeting : upcomingMeetings) {
            Duration duration = Duration.between(LocalDateTime.now(), meeting.getStartTime());
            
            if (duration.toHours() <= 24 && duration.toHours() >= 1) {
                List<Integer> participantIds = new ArrayList<>();
                if (meeting.getAttendeeIds() != null && !meeting.getAttendeeIds().isEmpty()) {
                    participantIds = Arrays.stream(meeting.getAttendeeIds().split(","))
                        .map(Integer::parseInt)
                        .toList();
                }
                participantIds.add(meeting.getCreatorId());
                
                for (Integer participantId : participantIds) {
                    OaReminder reminder = new OaReminder();
                    reminder.setReceiverId(participantId);
                    reminder.setType(com.petshop.enums.ReminderType.MEETING);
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
