package com.petshop.service.oa;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.oa.WorkOrder;
import com.petshop.entity.oa.WorkOrderLog;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 工单服务接口
 */
public interface WorkOrderService extends IService<WorkOrder> {

    ApiResponse<Map<String, Object>> getWorkOrderPage(Integer typeId, Integer handlerId, Integer creatorId, String status, Integer priority, String keyword, Integer pageNum, Integer pageSize);

    ApiResponse<WorkOrder> getWorkOrderDetail(Integer id);

    ApiResponse<WorkOrder> createWorkOrder(WorkOrder workOrder);

    ApiResponse<WorkOrder> updateWorkOrder(WorkOrder workOrder);

    ApiResponse<String> deleteWorkOrder(Integer id);

    ApiResponse<WorkOrder> assignWorkOrder(Integer id, Integer handlerId, String handlerName, Integer operatorId, String operatorName);

    ApiResponse<WorkOrder> transferWorkOrder(Integer id, Integer newHandlerId, String newHandlerName, String reason, Integer operatorId, String operatorName);

    ApiResponse<WorkOrder> updateStatus(Integer id, String status, String solution, Integer operatorId, String operatorName);

    ApiResponse<WorkOrder> resolveWorkOrder(Integer id, String solution, Integer operatorId, String operatorName);

    ApiResponse<WorkOrder> closeWorkOrder(Integer id, Integer operatorId, String operatorName);

    ApiResponse<WorkOrder> reopenWorkOrder(Integer id, String reason, Integer operatorId, String operatorName);

    ApiResponse<WorkOrder> rateWorkOrder(Integer id, Integer rating, String ratingComment);

    ApiResponse<List<WorkOrderLog>> getWorkOrderLogs(Integer workOrderId);

    ApiResponse<List<WorkOrder>> getMyWorkOrders(Integer userId, String status);

    ApiResponse<List<WorkOrder>> getPendingWorkOrders(Integer handlerId);

    ApiResponse<List<WorkOrder>> getOverdueWorkOrders();

    ApiResponse<List<WorkOrder>> getUpcomingWorkOrders(int hours);

    ApiResponse<Map<String, Object>> getWorkOrderStatistics(Integer handlerId);

    ApiResponse<Map<String, Object>> getSlaStatistics(LocalDateTime startTime, LocalDateTime endTime);

    ApiResponse<String> generateOrderNo();

    void checkSlaViolation();

    WorkOrder createWorkOrderLog(Integer workOrderId, String action, String actionDesc, String beforeStatus, String afterStatus, Integer operatorId, String operatorName, String remark);
}
