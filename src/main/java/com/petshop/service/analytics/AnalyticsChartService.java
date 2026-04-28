package com.petshop.service.analytics;

import com.petshop.dto.analytics.ChartDataDTO;
import com.petshop.dto.analytics.DashboardDTO;

import java.util.List;
import java.util.Map;

public interface AnalyticsChartService {

    ChartDataDTO getChartData(String chartCode, Map<String, Object> params);

    List<ChartDataDTO> getChartDatas(List<String> chartCodes, Map<String, Object> params);

    DashboardDTO getDashboard(String dashboardCode);

    DashboardDTO getDashboardById(Long id);

    List<DashboardDTO> getDashboards(String dashboardType);

    DashboardDTO createDashboard(DashboardDTO dashboardDTO);

    DashboardDTO updateDashboard(Long id, DashboardDTO dashboardDTO);

    void deleteDashboard(Long id);

    List<ChartDataDTO> getDashboardChartData(String dashboardCode, Map<String, Object> params);

    void refreshChartCache(String chartCode);

    void clearChartCache(String chartCode);
}
