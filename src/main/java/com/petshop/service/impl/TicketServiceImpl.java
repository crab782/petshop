package com.petshop.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.TicketAssignRequest;
import com.petshop.dto.TicketCreateRequest;
import com.petshop.dto.TicketUpdateRequest;
import com.petshop.entity.Ticket;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.TicketMapper;
import com.petshop.service.TicketService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TicketServiceImpl extends ServiceImpl<TicketMapper, Ticket> implements TicketService {

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long createTicket(TicketCreateRequest request, Long merchantId, Long creatorId, String creatorName) {
        Ticket ticket = Ticket.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .type(request.getType() != null ? request.getType() : "general")
                .priority(request.getPriority() != null ? request.getPriority() : "medium")
                .status("pending")
                .creatorId(creatorId)
                .creatorName(creatorName)
                .assigneeId(request.getAssigneeId())
                .assigneeName(request.getAssigneeName())
                .merchantId(merchantId)
                .orderId(request.getOrderId())
                .petId(request.getPetId())
                .attachmentUrl(request.getAttachmentUrl())
                .remark(request.getRemark())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        if (request.getAssigneeId() != null) {
            ticket.setStatus("assigned");
            ticket.setAssignedAt(LocalDateTime.now());
        }

        save(ticket);
        return ticket.getId();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean assignTicket(Long ticketId, TicketAssignRequest request, Long operatorId) {
        Ticket ticket = getById(ticketId);
        if (ticket == null) {
            throw new BusinessException("工单不存在");
        }

        if ("closed".equals(ticket.getStatus())) {
            throw new BusinessException("已关闭的工单不能重新分配");
        }

        ticket.setAssigneeId(request.getAssigneeId());
        ticket.setAssigneeName(request.getAssigneeName());
        ticket.setStatus("assigned");
        ticket.setAssignedAt(LocalDateTime.now());
        ticket.setUpdatedAt(LocalDateTime.now());

        if (request.getRemark() != null) {
            String existingRemark = ticket.getRemark();
            String newRemark = existingRemark != null && !existingRemark.isEmpty()
                    ? existingRemark + "\n" + request.getRemark()
                    : request.getRemark();
            ticket.setRemark(newRemark);
        }

        return updateById(ticket);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateTicketStatus(Long ticketId, String status, String solution, Long operatorId) {
        Ticket ticket = getById(ticketId);
        if (ticket == null) {
            throw new BusinessException("工单不存在");
        }

        String currentStatus = ticket.getStatus();
        if (!isValidStatusTransition(currentStatus, status)) {
            throw new BusinessException("无效的状态转换: " + currentStatus + " -> " + status);
        }

        ticket.setStatus(status);
        ticket.setUpdatedAt(LocalDateTime.now());

        if (solution != null && !solution.isEmpty()) {
            ticket.setSolution(solution);
        }

        switch (status) {
            case "in_progress":
                break;
            case "resolved":
                ticket.setResolvedAt(LocalDateTime.now());
                break;
            case "closed":
                ticket.setClosedAt(LocalDateTime.now());
                break;
        }

        return updateById(ticket);
    }

    private boolean isValidStatusTransition(String currentStatus, String newStatus) {
        if (currentStatus.equals(newStatus)) {
            return true;
        }

        switch (currentStatus) {
            case "pending":
                return "assigned".equals(newStatus) || "in_progress".equals(newStatus) || "closed".equals(newStatus);
            case "assigned":
                return "in_progress".equals(newStatus) || "pending".equals(newStatus) || "closed".equals(newStatus);
            case "in_progress":
                return "resolved".equals(newStatus) || "closed".equals(newStatus);
            case "resolved":
                return "closed".equals(newStatus) || "in_progress".equals(newStatus);
            case "closed":
                return false;
            default:
                return false;
        }
    }

    @Override
    public Ticket getTicketById(Long ticketId) {
        Ticket ticket = getById(ticketId);
        if (ticket == null) {
            throw new BusinessException("工单不存在");
        }
        return ticket;
    }

    @Override
    public List<Ticket> getTicketsByAssignee(Long assigneeId) {
        return baseMapper.findByAssigneeId(assigneeId);
    }

    @Override
    public List<Ticket> getTicketsByStatus(String status) {
        return baseMapper.findByStatus(status);
    }

    @Override
    public List<Ticket> getTicketsByMerchant(Long merchantId) {
        return baseMapper.findByMerchantId(merchantId);
    }

    @Override
    public List<Ticket> getTicketsByCreator(Long creatorId) {
        return baseMapper.findByCreatorId(creatorId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateTicket(Long ticketId, TicketUpdateRequest request, Long operatorId) {
        Ticket ticket = getById(ticketId);
        if (ticket == null) {
            throw new BusinessException("工单不存在");
        }

        if ("closed".equals(ticket.getStatus())) {
            throw new BusinessException("已关闭的工单不能修改");
        }

        if (request.getTitle() != null) {
            ticket.setTitle(request.getTitle());
        }
        if (request.getDescription() != null) {
            ticket.setDescription(request.getDescription());
        }
        if (request.getType() != null) {
            ticket.setType(request.getType());
        }
        if (request.getPriority() != null) {
            ticket.setPriority(request.getPriority());
        }
        if (request.getAttachmentUrl() != null) {
            ticket.setAttachmentUrl(request.getAttachmentUrl());
        }
        if (request.getSolution() != null) {
            ticket.setSolution(request.getSolution());
        }
        if (request.getRemark() != null) {
            ticket.setRemark(request.getRemark());
        }

        ticket.setUpdatedAt(LocalDateTime.now());
        return updateById(ticket);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deleteTicket(Long ticketId, Long operatorId) {
        Ticket ticket = getById(ticketId);
        if (ticket == null) {
            throw new BusinessException("工单不存在");
        }

        if (!"closed".equals(ticket.getStatus()) && !"pending".equals(ticket.getStatus())) {
            throw new BusinessException("只能删除待处理或已关闭的工单");
        }

        return removeById(ticketId);
    }

    @Override
    public int getActiveTicketCount(Long assigneeId) {
        return baseMapper.countActiveByAssigneeId(assigneeId);
    }
}
