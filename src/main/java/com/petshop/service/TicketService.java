package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.TicketAssignRequest;
import com.petshop.dto.TicketCreateRequest;
import com.petshop.dto.TicketUpdateRequest;
import com.petshop.entity.Ticket;

import java.util.List;

public interface TicketService extends IService<Ticket> {

    Long createTicket(TicketCreateRequest request, Long merchantId, Long creatorId, String creatorName);

    boolean assignTicket(Long ticketId, TicketAssignRequest request, Long operatorId);

    boolean updateTicketStatus(Long ticketId, String status, String solution, Long operatorId);

    Ticket getTicketById(Long ticketId);

    List<Ticket> getTicketsByAssignee(Long assigneeId);

    List<Ticket> getTicketsByStatus(String status);

    List<Ticket> getTicketsByMerchant(Long merchantId);

    List<Ticket> getTicketsByCreator(Long creatorId);

    boolean updateTicket(Long ticketId, TicketUpdateRequest request, Long operatorId);

    boolean deleteTicket(Long ticketId, Long operatorId);

    int getActiveTicketCount(Long assigneeId);
}
