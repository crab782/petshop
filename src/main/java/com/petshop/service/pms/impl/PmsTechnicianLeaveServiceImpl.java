package com.petshop.service.pms.impl;

import com.petshop.dto.pms.*;
import com.petshop.entity.pms.PmsTechnician;
import com.petshop.entity.pms.PmsTechnicianLeave;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.pms.PmsTechnicianLeaveMapper;
import com.petshop.mapper.pms.PmsTechnicianMapper;
import com.petshop.service.pms.PmsTechnicianLeaveService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
public class PmsTechnicianLeaveServiceImpl implements PmsTechnicianLeaveService {

    @Autowired
    private PmsTechnicianLeaveMapper leaveMapper;

    @Autowired
    private PmsTechnicianMapper technicianMapper;

    @Override
    public List<TechnicianLeaveDTO> findByMerchantId(Integer merchantId) {
        log.info("查询商家请假列表：merchantId={}", merchantId);
        List<PmsTechnicianLeave> leaves = leaveMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnicianLeave>()
                .eq(PmsTechnicianLeave::getMerchantId, merchantId)
                .orderByDesc(PmsTechnicianLeave::getCreatedAt)
        );
        return leaves.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    public List<TechnicianLeaveDTO> findByTechnicianId(Integer technicianId, Integer merchantId) {
        log.info("查询技师请假：technicianId={}, merchantId={}", technicianId, merchantId);
        List<PmsTechnicianLeave> leaves = leaveMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnicianLeave>()
                .eq(PmsTechnicianLeave::getTechnicianId, technicianId)
                .eq(PmsTechnicianLeave::getMerchantId, merchantId)
                .orderByDesc(PmsTechnicianLeave::getCreatedAt)
        );
        return leaves.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public TechnicianLeaveDTO create(Integer merchantId, TechnicianLeaveCreateRequest request) {
        log.info("创建请假申请：merchantId={}, technicianId={}", merchantId, request.getTechnicianId());

        PmsTechnician technician = technicianMapper.selectById(request.getTechnicianId());
        if (technician == null || !technician.getMerchantId().equals(merchantId)) {
            throw new BusinessException("技师不存在");
        }

        long days = ChronoUnit.DAYS.between(request.getStartDate(), request.getEndDate()) + 1;
        if (days <= 0) {
            throw new BusinessException("结束日期必须大于等于开始日期");
        }

        PmsTechnicianLeave leave = new PmsTechnicianLeave();
        leave.setMerchantId(merchantId);
        leave.setTechnicianId(request.getTechnicianId());
        leave.setLeaveType(request.getLeaveType());
        leave.setStartDate(request.getStartDate());
        leave.setEndDate(request.getEndDate());
        leave.setTotalDays(java.math.BigDecimal.valueOf(days));
        leave.setReason(request.getReason());
        leave.setApproveStatus("pending");

        leaveMapper.insert(leave);
        log.info("请假申请创建成功：id={}", leave.getId());
        return convertToDTO(leave);
    }

    @Override
    @Transactional
    public TechnicianLeaveDTO approve(Integer id, Integer merchantId, TechnicianLeaveApproveRequest request) {
        log.info("审批请假申请：id={}, merchantId={}, approveStatus={}", id, merchantId, request.getApproveStatus());

        PmsTechnicianLeave leave = leaveMapper.selectById(id);
        if (leave == null) {
            throw new BusinessException("请假记录不存在");
        }
        if (!leave.getMerchantId().equals(merchantId)) {
            throw new BusinessException("无权审批其他商家的请假");
        }
        if (!"pending".equals(leave.getApproveStatus())) {
            throw new BusinessException("该请假申请已审批");
        }

        leave.setApproveStatus(request.getApproveStatus());
        leave.setApproveTime(LocalDateTime.now());
        leave.setRemarks(request.getRemarks());

        if ("approved".equals(request.getApproveStatus())) {
            PmsTechnician technician = technicianMapper.selectById(leave.getTechnicianId());
            if (technician != null && "active".equals(technician.getWorkStatus())) {
                if (leave.getStartDate().isBefore(LocalDate.now()) || 
                    leave.getStartDate().isEqual(LocalDate.now())) {
                    technician.setWorkStatus("on_leave");
                    technicianMapper.updateById(technician);
                }
            }
        }

        leaveMapper.updateById(leave);
        log.info("请假申请审批完成：id={}", id);
        return convertToDTO(leave);
    }

    @Override
    @Transactional
    public void delete(Integer id, Integer merchantId) {
        log.info("删除请假记录：id={}, merchantId={}", id, merchantId);
        PmsTechnicianLeave leave = leaveMapper.selectById(id);
        if (leave == null) {
            throw new BusinessException("请假记录不存在");
        }
        if (!leave.getMerchantId().equals(merchantId)) {
            throw new BusinessException("无权删除其他商家的请假记录");
        }

        leaveMapper.deleteById(id);
        log.info("请假记录删除成功：id={}", id);
    }

    private TechnicianLeaveDTO convertToDTO(PmsTechnicianLeave leave) {
        TechnicianLeaveDTO dto = new TechnicianLeaveDTO();
        dto.setId(leave.getId());
        dto.setTechnicianId(leave.getTechnicianId());
        dto.setLeaveType(leave.getLeaveType());
        dto.setStartDate(leave.getStartDate());
        dto.setEndDate(leave.getEndDate());
        dto.setTotalDays(leave.getTotalDays());
        dto.setReason(leave.getReason());
        dto.setApproverId(leave.getApproverId());
        dto.setApproveStatus(leave.getApproveStatus());
        dto.setApproveTime(leave.getApproveTime());
        dto.setRemarks(leave.getRemarks());
        dto.setCreatedAt(leave.getCreatedAt());

        PmsTechnician technician = technicianMapper.selectById(leave.getTechnicianId());
        if (technician != null) {
            dto.setTechnicianName(technician.getName());
        }

        return dto;
    }
}
