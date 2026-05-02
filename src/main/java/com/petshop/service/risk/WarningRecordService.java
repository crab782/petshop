package com.petshop.service.risk;

import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.WarningRecord;

import java.util.List;
import java.util.Map;

public interface WarningRecordService {

    WarningRecord getById(Long id);

    PageResult<WarningRecord> getPage(Integer pageNum, Integer pageSize, String warningType, String status);

    List<WarningRecord> getAll();

    List<WarningRecord> getByType(String warningType);

    List<WarningRecord> getByStatus(String status);

    void handleWarning(Long id, String handleResult);

    List<Map<String, Object>> countByType();

    Long countTotal();

    Long countUnhandled();

    PageResult<Map<String, Object>> getNotificationList(Integer page, Integer size, String notificationType, 
                                                        String sendStatus, String startTime, String endTime);

    void resendNotification(Long id);

    Map<String, Object> getStatistics(String startTime, String endTime);
}
