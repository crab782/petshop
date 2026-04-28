package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ComplaintEscalationRequest;
import com.petshop.entity.cs.ComplaintEscalation;

import java.util.List;

public interface ComplaintEscalationService extends IService<ComplaintEscalation> {

    ComplaintEscalation checkAndEscalate(Long complaintId);

    ComplaintEscalation escalateComplaint(Long complaintId, String reason);

    ComplaintEscalation escalateComplaint(ComplaintEscalationRequest request);

    void notifyEscalation(Long escalationId);

    List<ComplaintEscalation> getEscalationsByStatus(String status);

    List<ComplaintEscalation> getEscalationsByComplaint(Long complaintId);

    boolean approveEscalation(Long escalationId, Integer approverId, String approverName, boolean approved, String comment);

    int getEscalationCount(Long complaintId);

    void checkTimeout();
}
