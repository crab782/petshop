package com.petshop.finance.client;

import com.petshop.finance.dto.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Component
public class CreditApiClientImpl implements CreditApiClient {

    @Override
    public CreditReportResponse queryCreditReport(CreditReportRequest request) {
        log.info("模拟查询信用报告: idCard={}, name={}", request.getIdCard(), request.getName());
        
        try {
            Thread.sleep(800);
            
            List<CreditReportResponse.CreditRecord> records = new ArrayList<>();
            
            CreditReportResponse.CreditRecord record1 = new CreditReportResponse.CreditRecord();
            record1.setInstitution("工商银行");
            record1.setType("个人贷款");
            record1.setAmount(new BigDecimal("50000.00"));
            record1.setStatus("正常");
            record1.setOccurTime(LocalDateTime.now().minusYears(1));
            records.add(record1);
            
            CreditReportResponse.CreditRecord record2 = new CreditReportResponse.CreditRecord();
            record2.setInstitution("招商银行");
            record2.setType("信用卡");
            record2.setAmount(new BigDecimal("20000.00"));
            record2.setStatus("正常");
            record2.setOccurTime(LocalDateTime.now().minusMonths(6));
            records.add(record2);
            
            CreditReportResponse response = new CreditReportResponse();
            response.setSuccess(true);
            response.setMessage("查询成功");
            response.setIdCard(request.getIdCard());
            response.setName(request.getName());
            response.setCreditScore(720);
            response.setCreditLevel("良好");
            response.setOverdueCount(0);
            response.setOverdueAmount(BigDecimal.ZERO);
            response.setLoanCount(1);
            response.setTotalLoanAmount(new BigDecimal("50000.00"));
            response.setOutstandingAmount(new BigDecimal("30000.00"));
            response.setCreditCardCount(2);
            response.setCreditCardLimit(new BigDecimal("50000.00"));
            response.setCreditCardUsed(new BigDecimal("15000.00"));
            response.setRecords(records);
            response.setQueryTime(LocalDateTime.now());
            
            log.info("信用报告查询成功: idCard={}, score={}", request.getIdCard(), response.getCreditScore());
            
            return response;
            
        } catch (InterruptedException e) {
            log.error("信用报告查询失败: {}", e.getMessage());
            Thread.currentThread().interrupt();
            
            CreditReportResponse response = new CreditReportResponse();
            response.setSuccess(false);
            response.setMessage("查询失败: 系统异常");
            response.setIdCard(request.getIdCard());
            response.setErrorCode("SYSTEM_ERROR");
            response.setErrorMsg(e.getMessage());
            response.setQueryTime(LocalDateTime.now());
            
            return response;
        }
    }

    @Override
    public BlacklistQueryResponse queryBlacklist(BlacklistQueryRequest request) {
        log.info("模拟查询黑名单: idCard={}, name={}", request.getIdCard(), request.getName());
        
        try {
            Thread.sleep(500);
            
            BlacklistQueryResponse response = new BlacklistQueryResponse();
            response.setSuccess(true);
            response.setMessage("查询成功");
            response.setIdCard(request.getIdCard());
            response.setName(request.getName());
            response.setInBlacklist(false);
            response.setRiskLevel("LOW");
            response.setRecords(new ArrayList<>());
            response.setQueryTime(LocalDateTime.now());
            
            log.info("黑名单查询成功: idCard={}, inBlacklist={}", 
                    request.getIdCard(), response.getInBlacklist());
            
            return response;
            
        } catch (InterruptedException e) {
            log.error("黑名单查询失败: {}", e.getMessage());
            Thread.currentThread().interrupt();
            
            BlacklistQueryResponse response = new BlacklistQueryResponse();
            response.setSuccess(false);
            response.setMessage("查询失败: 系统异常");
            response.setIdCard(request.getIdCard());
            response.setErrorCode("SYSTEM_ERROR");
            response.setErrorMsg(e.getMessage());
            response.setQueryTime(LocalDateTime.now());
            
            return response;
        }
    }

    @Override
    public CreditEventResponse submitCreditEvent(CreditEventRequest request) {
        log.info("模拟提交信用事件: idCard={}, eventType={}, amount={}", 
                request.getIdCard(), request.getEventType(), request.getAmount());
        
        try {
            Thread.sleep(600);
            
            CreditEventResponse response = new CreditEventResponse();
            response.setSuccess(true);
            response.setMessage("信用事件提交成功");
            response.setIdCard(request.getIdCard());
            response.setEventType(request.getEventType());
            response.setReferenceNo(request.getReferenceNo());
            response.setStatus("SUBMITTED");
            response.setSubmitTime(LocalDateTime.now());
            
            log.info("信用事件提交成功: idCard={}, eventType={}, refNo={}", 
                    request.getIdCard(), request.getEventType(), request.getReferenceNo());
            
            return response;
            
        } catch (InterruptedException e) {
            log.error("信用事件提交失败: {}", e.getMessage());
            Thread.currentThread().interrupt();
            
            CreditEventResponse response = new CreditEventResponse();
            response.setSuccess(false);
            response.setMessage("提交失败: 系统异常");
            response.setIdCard(request.getIdCard());
            response.setEventType(request.getEventType());
            response.setErrorCode("SYSTEM_ERROR");
            response.setErrorMsg(e.getMessage());
            response.setSubmitTime(LocalDateTime.now());
            
            return response;
        }
    }

    @Override
    public String getProviderName() {
        return "模拟征信系统";
    }
}
