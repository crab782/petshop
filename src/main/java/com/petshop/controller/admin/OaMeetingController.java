package com.petshop.controller.admin;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.oa.CreateMeetingRequest;
import com.petshop.dto.oa.MeetingCheckinDTO;
import com.petshop.dto.oa.MeetingDTO;
import com.petshop.dto.oa.MeetingRoomDTO;
import com.petshop.dto.oa.MeetingRoomRequest;
import com.petshop.service.OaMeetingService;
import com.petshop.service.OaMeetingRoomService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 平台端会议管理控制器
 * 提供会议室管理、会议预约、会议签到等功能
 */
@Tag(name = "平台端会议管理", description = "平台端 OA 会议管理相关接口")
@RestController
@RequestMapping("/api/admin/oa/meeting")
@PreAuthorize("hasRole('ADMIN')")
public class OaMeetingController {

    private final OaMeetingRoomService meetingRoomService;
    private final OaMeetingService meetingService;

    public OaMeetingController(OaMeetingRoomService meetingRoomService,
                               OaMeetingService meetingService) {
        this.meetingRoomService = meetingRoomService;
        this.meetingService = meetingService;
    }

    // ==================== 会议室管理接口 ====================

    /**
     * 创建会议室
     *
     * @param request 会议室创建请求
     * @return 会议室 ID
     */
    @Operation(summary = "创建会议室", description = "创建新的会议室，包含会议室名称、位置、容纳人数等信息")
    @PostMapping("/room")
    public ResponseEntity<ApiResponse<Integer>> createMeetingRoom(
            @Valid @RequestBody @Parameter(description = "会议室创建请求") MeetingRoomRequest request) {
        Integer roomId = meetingRoomService.createMeetingRoom(request, 0L, 0L);
        return ResponseEntity.ok(ApiResponse.success(roomId, "会议室创建成功"));
    }

    /**
     * 获取会议室列表
     *
     * @param available 是否只查询可用会议室（可选）
     * @return 会议室列表
     */
    @Operation(summary = "获取会议室列表", description = "获取会议室列表，支持按可用状态筛选")
    @GetMapping("/room/list")
    public ResponseEntity<ApiResponse<List<MeetingRoomDTO>>> getMeetingRoomList(
            @RequestParam(required = false) @Parameter(description = "是否只查询可用会议室") Boolean available) {
        List<MeetingRoomDTO> rooms;
        if (available != null && available) {
            rooms = meetingRoomService.getAvailableMeetingRooms();
        } else {
            rooms = meetingRoomService.getAllMeetingRooms();
        }
        return ResponseEntity.ok(ApiResponse.success(rooms));
    }

    // ==================== 会议管理接口 ====================

    /**
     * 创建会议
     *
     * @param request 会议创建请求
     * @return 会议 ID
     */
    @Operation(summary = "创建会议", description = "创建新的会议，包含会议主题、时间、地点、参会人员等信息")
    @PostMapping
    public ResponseEntity<ApiResponse<Integer>> createMeeting(
            @Valid @RequestBody @Parameter(description = "会议创建请求") CreateMeetingRequest request) {
        Integer meetingId = meetingService.createMeeting(request, 0L, 0L).intValue();
        return ResponseEntity.ok(ApiResponse.success(meetingId, "会议创建成功"));
    }

    /**
     * 获取会议列表
     *
     * @param status 会议状态（可选）
     * @param startDate 开始日期（可选）
     * @param endDate 结束日期（可选）
     * @return 会议列表
     */
    @Operation(summary = "获取会议列表", description = "获取会议列表，支持按状态和日期范围筛选")
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<MeetingDTO>>> getMeetingList(
            @RequestParam(required = false) @Parameter(description = "会议状态") String status,
            @RequestParam(required = false) @Parameter(description = "开始日期") @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @Parameter(description = "结束日期") @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        List<MeetingDTO> meetings;
        if (startDate != null && endDate != null) {
            meetings = meetingService.getMeetingsInRange(0L, 0L, 
                startDate.atStartOfDay(), endDate.atTime(23, 59, 59));
        } else if (status != null) {
            meetings = meetingService.getMyMeetings(0L, 0L, status);
        } else {
            meetings = meetingService.getMyMeetings(0L, 0L, null);
        }
        return ResponseEntity.ok(ApiResponse.success(meetings));
    }

    /**
     * 会议签到
     *
     * @param id 会议 ID
     * @param checkinDTO 签到信息
     * @return 是否签到成功
     */
    @Operation(summary = "会议签到", description = "对指定会议进行签到操作")
    @PostMapping("/{id}/checkin")
    public ResponseEntity<ApiResponse<Boolean>> checkIn(
            @PathVariable @Parameter(description = "会议 ID") Long id,
            @Valid @RequestBody @Parameter(description = "签到信息") MeetingCheckinDTO checkinDTO) {
        boolean result = meetingService.checkIn(id, 0L);
        return ResponseEntity.ok(ApiResponse.success(result, "签到成功"));
    }

    // ==================== 会议统计接口 ====================

    /**
     * 获取会议统计信息
     *
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 会议统计信息
     */
    @Operation(summary = "获取会议统计", description = "获取会议统计数据，包括会议数量、参会人数等")
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMeetingStats(
            @RequestParam @Parameter(description = "开始日期", required = true) 
            @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam @Parameter(description = "结束日期", required = true) 
            @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalMeetings", 0);
        stats.put("totalAttendees", 0);
        stats.put("checkInRate", 0.0);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
