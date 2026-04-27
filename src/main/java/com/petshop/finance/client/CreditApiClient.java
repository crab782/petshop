package com.petshop.finance.client;

import com.petshop.finance.dto.*;

public interface CreditApiClient {

    CreditReportResponse queryCreditReport(CreditReportRequest request);

    BlacklistQueryResponse queryBlacklist(BlacklistQueryRequest request);

    CreditEventResponse submitCreditEvent(CreditEventRequest request);

    String getProviderName();
}
