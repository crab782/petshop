package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.oa.MeetingRoomDTO;
import com.petshop.dto.oa.MeetingRoomRequest;
import com.petshop.entity.OaMeeting;
import com.petshop.entity.OaMeetingRoom;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.OaMeetingMapper;
import com.petshop.mapper.OaMeetingRoomMapper;
import com.petshop.service.OaMeetingRoomService;
import com.petshop.util.CacheLock;
import com.petshop.util.CacheUtil;
import org.springframework.beans.BeanUtils;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * 会议室管理服务实现类
 * 功能：会议室管理、会议室查询、可用性检查
 */
@Service
public class OaMeetingRoomServiceImpl extends ServiceImpl<OaMeetingRoomMapper, OaMeetingRoom> implements OaMeetingRoomService {

    private final OaMeetingMapper meetingMapper;
    private final CacheUtil cacheUtil;
    private final CacheLock cacheLock;

    public OaMeetingRoomServiceImpl(OaMeetingMapper meetingMapper,
                                     CacheUtil cacheUtil,
                                     CacheLock cacheLock) {
        this.meetingMapper = meetingMapper;
        this.cacheUtil = cacheUtil;
        this.cacheLock = cacheLock;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    @CacheEvict(value = "meetingRoom", allEntries = true)
    public boolean createMeetingRoom(MeetingRoomRequest request, Long merchantId, Long userId) {
        OaMeetingRoom room = OaMeetingRoom.builder()
                .name(request.getName())
                .location(request.getLocation())
                .capacity(request.getCapacity())
                .facilities(request.getFacilities())
                .description(request.getDescription())
                .sortOrder(request.getSortOrder())
                .status(request.getStatus())
                .build();
        
        save(room);
        return room.getId() != null;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateMeetingRoom(Integer roomId, MeetingRoomRequest request, Long userId) {
        OaMeetingRoom room = getById(roomId);
        if (room == null) {
            throw new BusinessException("会议室不存在");
        }
        
        room.setName(request.getName());
        room.setLocation(request.getLocation());
        room.setCapacity(request.getCapacity());
        room.setFacilities(request.getFacilities());
        room.setDescription(request.getDescription());
        room.setSortOrder(request.getSortOrder());
        room.setStatus(request.getStatus());
        
        updateById(room);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deleteMeetingRoom(Integer roomId, Long userId) {
        OaMeetingRoom room = getById(roomId);
        if (room == null) {
            throw new BusinessException("会议室不存在");
        }
        
        // 检查是否有进行中的会议
        List<OaMeeting> meetings = meetingMapper.selectList(new LambdaQueryWrapper<OaMeeting>()
                .eq(OaMeeting::getMeetingRoomId, roomId)
                .in(OaMeeting::getStatus, 0, 1)); // 未开始或进行中
        
        if (!meetings.isEmpty()) {
            throw new BusinessException("该会议室有待进行中的会议，无法删除");
        }
        
        removeById(roomId);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean toggleMeetingRoomStatus(Integer roomId, Integer status, Long userId) {
        OaMeetingRoom room = getById(roomId);
        if (room == null) {
            throw new BusinessException("会议室不存在");
        }
        
        if (status < 0 || status > 1) {
            throw new BusinessException("状态值必须为 0 或 1");
        }
        
        room.setStatus(status);
        updateById(room);
        return true;
    }

    @Override
    @Cacheable(value = "meetingRoom", key = "'available'", unless = "#result == null")
    public List<MeetingRoomDTO> getAvailableMeetingRooms() {
        log.debug("从数据库加载可用会议室列表");
        List<OaMeetingRoom> rooms = baseMapper.findAllAvailable();
        return convertToDTOList(rooms);
    }

    @Override
    public List<MeetingRoomDTO> getAvailableMeetingRoomsInRange(LocalDateTime startTime, LocalDateTime endTime) {
        if (startTime.isAfter(endTime) || startTime.isEqual(endTime)) {
            throw new BusinessException("开始时间必须早于结束时间");
        }
        
        List<OaMeetingRoom> rooms = baseMapper.findAvailableByTime(startTime, endTime);
        return convertToDTOList(rooms);
    }

    @Override
    @Cacheable(value = "meetingRoom", key = "'detail:' + #roomId", unless = "#result == null")
    public MeetingRoomDTO getMeetingRoomDetail(Integer roomId) {
        log.debug("从数据库加载会议室详情：roomId={}", roomId);
        OaMeetingRoom room = baseMapper.getById(roomId);
        if (room == null) {
            cacheUtil.setNullCache("meetingRoom:detail:" + roomId, 5, TimeUnit.MINUTES);
            throw new BusinessException("会议室不存在");
        }
        
        return convertToDTO(room);
    }

    @Override
    public List<MeetingRoomDTO> getAllMeetingRooms() {
        List<OaMeetingRoom> rooms = list(new LambdaQueryWrapper<OaMeetingRoom>()
                .orderByAsc(OaMeetingRoom::getSortOrder));
        return convertToDTOList(rooms);
    }

    @Override
    public boolean isMeetingRoomAvailable(Integer roomId, LocalDateTime startTime, LocalDateTime endTime) {
        OaMeetingRoom room = getById(roomId);
        if (room == null) {
            throw new BusinessException("会议室不存在");
        }
        
        if (room.getStatus() != 1) {
            return false;
        }
        
        List<OaMeetingRoom> availableRooms = baseMapper.findAvailableByTime(startTime, endTime);
        return availableRooms.stream().anyMatch(r -> r.getId().equals(roomId));
    }

    @Override
    public int countMeetingRoomUsage(Integer roomId, LocalDate startDate, LocalDate endDate) {
        if (startDate.isAfter(endDate)) {
            throw new BusinessException("开始日期必须早于结束日期");
        }
        
        return baseMapper.countBookings(roomId, startDate, endDate);
    }

    /**
     * 将实体转换为 DTO
     */
    private MeetingRoomDTO convertToDTO(OaMeetingRoom room) {
        MeetingRoomDTO dto = new MeetingRoomDTO();
        BeanUtils.copyProperties(room, dto);
        
        // 解析设备配置列表
        if (room.getFacilities() != null && !room.getFacilities().isEmpty()) {
            dto.setFacilitiesList(Arrays.asList(room.getFacilities().split(",")));
        }
        
        // 设置状态描述
        dto.setStatusText(room.getStatus() == 1 ? "启用" : "禁用");
        
        // 默认可用
        dto.setIsAvailable(room.getStatus() == 1);
        
        return dto;
    }

    /**
     * 将实体列表转换为 DTO 列表
     */
    private List<MeetingRoomDTO> convertToDTOList(List<OaMeetingRoom> rooms) {
        List<MeetingRoomDTO> result = new ArrayList<>();
        for (OaMeetingRoom room : rooms) {
            result.add(convertToDTO(room));
        }
        return result;
    }
}
