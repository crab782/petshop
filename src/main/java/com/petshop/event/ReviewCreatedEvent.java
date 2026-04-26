package com.petshop.event;

import lombok.Getter;
import org.springframework.context.ApplicationEvent;

@Getter
public class ReviewCreatedEvent extends ApplicationEvent {

    private final Integer reviewId;
    private final Integer userId;
    private final Integer merchantId;
    private final Integer serviceId;
    private final Integer rating;
    private final String comment;

    public ReviewCreatedEvent(Object source, Integer reviewId, Integer userId, Integer merchantId,
                              Integer serviceId, Integer rating, String comment) {
        super(source);
        this.reviewId = reviewId;
        this.userId = userId;
        this.merchantId = merchantId;
        this.serviceId = serviceId;
        this.rating = rating;
        this.comment = comment;
    }
}
