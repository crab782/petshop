# Fix OrderValidationServiceImpl
$content = @"
package com.petshop.service.impl;

import org.springframework.stereotype.Service;
import java.util.Map;
import com.petshop.service.OrderValidationService;

@Service
public class OrderValidationServiceImpl implements OrderValidationService {

    @Override
    public ValidationResult validateOrder(Object orderRequest) {
        return null;
    }

    @Override
    public ValidationResult validateDeliveryMethod(Integer productId, String deliveryMethod) {
        return null;
    }
}
"@
[System.IO.File]::WriteAllText('E:\g\petshop\src\main\java\com\petshop\service\impl\OrderValidationServiceImpl.java', $content, (New-Object System.Text.UTF8Encoding $false))
