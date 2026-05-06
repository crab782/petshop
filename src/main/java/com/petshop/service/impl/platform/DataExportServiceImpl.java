package com.petshop.service.impl.platform;

import com.petshop.service.impl.platform.DataExportServiceImpl;


import com.petshop.dto.platform.DataExportRequest;
import com.petshop.dto.platform.DataExportResponse;
import com.petshop.service.platform.DataExportService;


import org.springframework.stereotype.Service;
import java.time.LocalDate;

@Service
public class DataExportServiceImpl implements DataExportService {

    @Override
    public DataExportResponse exportData(DataExportRequest request) {
        return null;
    }

    @Override
    public DataExportResponse exportOverview(LocalDate startDate, LocalDate endDate, String format) {
        return null;
    }

    @Override
    public DataExportResponse exportRevenue(LocalDate startDate, LocalDate endDate, String format) {
        return null;
    }

    @Override
    public DataExportResponse exportOrders(LocalDate startDate, LocalDate endDate, String format) {
        return null;
    }

    @Override
    public DataExportResponse exportUsers(LocalDate startDate, LocalDate endDate, String format) {
        return null;
    }

    @Override
    public DataExportResponse exportShops(LocalDate startDate, LocalDate endDate, String format) {
        return null;
    }

    @Override
    public DataExportResponse exportProducts(LocalDate startDate, LocalDate endDate, String format) {
        return null;
    }

    @Override
    public DataExportResponse exportReviews(LocalDate startDate, LocalDate endDate, String format) {
        return null;
    }

    @Override
    public DataExportResponse exportServices(LocalDate startDate, LocalDate endDate, String format) {
        return null;
    }

    @Override
    public DataExportResponse exportSurveys(LocalDate startDate, LocalDate endDate, String format) {
        return null;
    }

    @Override
    public DataExportResponse exportAppointments(LocalDate startDate, LocalDate endDate, String format) {
        return null;
    }

    @Override
    public DataExportResponse exportMerchantDetails(LocalDate startDate, LocalDate endDate, String format) {
        return null;
    }
}
