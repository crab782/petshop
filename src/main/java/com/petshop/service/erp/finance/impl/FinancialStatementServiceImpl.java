package com.petshop.service.erp.finance.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.FinancialStatement;
import com.petshop.mapper.erp.finance.FinancialStatementMapper;
import com.petshop.service.erp.finance.FinancialStatementService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class FinancialStatementServiceImpl extends ServiceImpl<FinancialStatementMapper, FinancialStatement> implements FinancialStatementService {

    @Autowired
    private FinancialStatementMapper financialStatementMapper;

    @Override
    public ApiResponse<Map<String, Object>> getFinancialStatementPage(Integer statementType, Integer statementStatus, LocalDate startDate, LocalDate endDate, Integer pageNum, Integer pageSize) {
        Page<FinancialStatement> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<FinancialStatement> wrapper = new LambdaQueryWrapper<>();
        
        if (statementType != null) {
            wrapper.eq(FinancialStatement::getStatementType, statementType);
        }
        if (statementStatus != null) {
            wrapper.eq(FinancialStatement::getStatus, statementStatus);
        }
        if (startDate != null) {
            wrapper.ge(FinancialStatement::getStatementDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(FinancialStatement::getStatementDate, endDate);
        }
        
        Page<FinancialStatement> resultPage = this.page(page, wrapper);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<FinancialStatement> getFinancialStatementDetail(Long id) {
        FinancialStatement financialStatement = this.getById(id);
        if (financialStatement == null) {
            return ApiResponse.error("财务报表不存在");
        }
        return ApiResponse.success(financialStatement);
    }

    @Override
    public ApiResponse<FinancialStatement> createFinancialStatement(FinancialStatement financialStatement) {
        financialStatement.setCreatedAt(LocalDateTime.now());
        financialStatement.setUpdatedAt(LocalDateTime.now());
        this.save(financialStatement);
        return ApiResponse.success(financialStatement);
    }

    @Override
    public ApiResponse<FinancialStatement> updateFinancialStatement(FinancialStatement financialStatement) {
        financialStatement.setUpdatedAt(LocalDateTime.now());
        this.updateById(financialStatement);
        return ApiResponse.success(financialStatement);
    }

    @Override
    public ApiResponse<String> deleteFinancialStatement(Long id) {
        this.removeById(id);
        return ApiResponse.success("删除成功");
    }

    @Override
    public ApiResponse<FinancialStatement> generateFinancialStatement(Integer type, LocalDate startDate, LocalDate endDate) {
        FinancialStatement statement = new FinancialStatement();
        statement.setStatementType(type);
        statement.setStatementDate(startDate);
        statement.setStartDate(startDate);
        statement.setEndDate(endDate);
        statement.setStatementName("财务报表-" + startDate.format(DateTimeFormatter.ofPattern("yyyy-MM-dd")));
        statement.setStatus(1);
        statement.setCreatedAt(LocalDateTime.now());
        statement.setUpdatedAt(LocalDateTime.now());
        this.save(statement);
        return ApiResponse.success(statement);
    }

    @Override
    public ApiResponse<String> auditStatement(Long id, boolean approved, String opinion) {
        FinancialStatement financialStatement = this.getById(id);
        if (financialStatement == null) {
            return ApiResponse.error("财务报表不存在");
        }
        financialStatement.setStatus(approved ? 2 : 3);
        financialStatement.setAuditOpinion(opinion);
        financialStatement.setAuditTime(LocalDateTime.now());
        financialStatement.setUpdatedAt(LocalDateTime.now());
        this.updateById(financialStatement);
        return ApiResponse.success(approved ? "审核通过" : "审核驳回");
    }

    @Override
    public ApiResponse<String> publishStatement(Long id) {
        FinancialStatement financialStatement = this.getById(id);
        if (financialStatement == null) {
            return ApiResponse.error("财务报表不存在");
        }
        financialStatement.setStatus(4);
        financialStatement.setPublishTime(LocalDateTime.now());
        financialStatement.setUpdatedAt(LocalDateTime.now());
        this.updateById(financialStatement);
        return ApiResponse.success("发布成功");
    }

    @Override
    public ApiResponse<String> downloadStatement(Long id) {
        FinancialStatement financialStatement = this.getById(id);
        if (financialStatement == null) {
            return ApiResponse.error("财务报表不存在");
        }
        String filePath = financialStatement.getExportPath();
        if (filePath == null || filePath.isEmpty()) {
            return ApiResponse.error("报表文件未生成");
        }
        return ApiResponse.success(filePath);
    }

    @Override
    public ApiResponse<Map<String, Object>> getFinancialOverview(LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<FinancialStatement> wrapper = new LambdaQueryWrapper<>();
        if (startDate != null) {
            wrapper.ge(FinancialStatement::getStatementDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(FinancialStatement::getStatementDate, endDate);
        }
        List<FinancialStatement> list = this.list(wrapper);
        Map<String, Object> overview = new HashMap<>();
        overview.put("totalCount", list.size());
        overview.put("startDate", startDate);
        overview.put("endDate", endDate);
        return ApiResponse.success(overview);
    }

    @Override
    public ApiResponse<String> generateDailyReport(LocalDate date) {
        FinancialStatement statement = new FinancialStatement();
        statement.setStatementType(1);
        statement.setStatementDate(date);
        statement.setStartDate(date);
        statement.setEndDate(date);
        statement.setStatementName("日报表-" + date.format(DateTimeFormatter.ofPattern("yyyy-MM-dd")));
        statement.setStatus(1);
        statement.setCreatedAt(LocalDateTime.now());
        statement.setUpdatedAt(LocalDateTime.now());
        
        this.save(statement);
        
        return ApiResponse.success("日报表生成成功");
    }

    @Override
    public ApiResponse<String> generateMonthlyReport(Integer year, Integer month) {
        LocalDate date = LocalDate.of(year, month, 1);
        FinancialStatement statement = new FinancialStatement();
        statement.setStatementType(3);
        statement.setStatementDate(date);
        statement.setStartDate(date);
        statement.setEndDate(date.withDayOfMonth(date.lengthOfMonth()));
        statement.setStatementName("月报表-" + year + "-" + String.format("%02d", month));
        statement.setStatus(1);
        statement.setCreatedAt(LocalDateTime.now());
        statement.setUpdatedAt(LocalDateTime.now());
        
        this.save(statement);
        
        return ApiResponse.success("月报表生成成功");
    }

    @Override
    public ApiResponse<String> generateYearlyReport(Integer year) {
        LocalDate date = LocalDate.of(year, 1, 1);
        FinancialStatement statement = new FinancialStatement();
        statement.setStatementType(4);
        statement.setStatementDate(date);
        statement.setStartDate(date);
        statement.setEndDate(date.withMonth(12).withDayOfMonth(31));
        statement.setStatementName("年度报表-" + year);
        statement.setStatus(1);
        statement.setCreatedAt(LocalDateTime.now());
        statement.setUpdatedAt(LocalDateTime.now());
        
        this.save(statement);
        
        return ApiResponse.success("年度报表生成成功");
    }

    @Override
    public ApiResponse<Map<String, Object>> getStatementStatistics(Integer statementType, LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<FinancialStatement> wrapper = new LambdaQueryWrapper<>();
        
        if (statementType != null) {
            wrapper.eq(FinancialStatement::getStatementType, statementType);
        }
        if (startDate != null) {
            wrapper.ge(FinancialStatement::getStatementDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(FinancialStatement::getStatementDate, endDate);
        }
        
        List<FinancialStatement> list = this.list(wrapper);
        
        Map<String, Object> statistics = new HashMap<>();
        statistics.put("totalCount", list.size());
        
        Map<Integer, Long> typeCount = new HashMap<>();
        for (FinancialStatement statement : list) {
            typeCount.merge(statement.getStatementType(), 1L, Long::sum);
        }
        statistics.put("typeCount", typeCount);
        
        return ApiResponse.success(statistics);
    }

    @Override
    public ApiResponse<String> exportFinancialStatement(Long id) {
        FinancialStatement financialStatement = this.getById(id);
        if (financialStatement == null) {
            return ApiResponse.error("财务报表不存在");
        }
        
        String filePath = "/exports/financial_statement_" + id + "_" + System.currentTimeMillis() + ".xlsx";
        
        financialStatement.setExportPath(filePath);
        financialStatement.setExportTime(LocalDateTime.now());
        financialStatement.setUpdatedAt(LocalDateTime.now());
        this.updateById(financialStatement);
        
        return ApiResponse.success(filePath);
    }

    @Override
    public ApiResponse<FinancialStatement> getLatestStatement(Integer statementType) {
        LambdaQueryWrapper<FinancialStatement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(FinancialStatement::getStatementType, statementType)
                .orderByDesc(FinancialStatement::getStatementDate);
        FinancialStatement statement = this.getOne(wrapper);
        
        return statement != null ? ApiResponse.success(statement) : ApiResponse.error("未找到报表");
    }

    @Override
    public ApiResponse<String> batchGenerateStatements(LocalDate startDate, LocalDate endDate, Integer type) {
        int count = 0;
        LocalDate current = startDate;
        
        while (!current.isAfter(endDate)) {
            FinancialStatement statement = new FinancialStatement();
            statement.setStatementType(type);
            statement.setStatementDate(current);
            statement.setStartDate(current);
            statement.setEndDate(current);
            
            if (type == 1) {
                statement.setStatementName("日报表-" + current.format(DateTimeFormatter.ofPattern("yyyy-MM-dd")));
            } else if (type == 2) {
                statement.setStatementName("月报表-" + current.getYear() + "-" + String.format("%02d", current.getMonthValue()));
            } else if (type == 3) {
                statement.setStatementName("年度报表-" + current.getYear());
            }
            
            statement.setStatus(1);
            statement.setCreatedAt(LocalDateTime.now());
            statement.setUpdatedAt(LocalDateTime.now());
            
            this.save(statement);
            count++;
            
            if (type == 1) {
                current = current.plusDays(1);
            } else if (type == 2) {
                current = current.plusMonths(1);
            } else {
                current = current.plusYears(1);
            }
        }
        
        return ApiResponse.success("批量生成成功，共生成 " + count + " 条记录");
    }
}
