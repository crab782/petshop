package com.petshop.finance.client;

import com.petshop.finance.dto.*;

public interface InsuranceApiClient {

    PolicySyncResponse syncPolicy(PolicySyncRequest request);

    ClaimSyncResponse syncClaim(ClaimSyncRequest request);

    PolicyStatusResponse getPolicyStatus(String policyNumber);

    ClaimStatusResponse getClaimStatus(String claimNumber);

    String getProviderName();
}
