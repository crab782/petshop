package com.petshop.service.impl;

import com.petshop.entity.AdoptionApplication;
import com.petshop.mapper.AdoptionApplicationMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdoptionAuditServiceImplTest {

    @Mock
    private AdoptionApplicationMapper mapper;

    @InjectMocks
    private AdoptionAuditServiceImpl service;

    @Test
    void submitApplicationSetsDefaultsAndInserts() {
        when(mapper.insert(any(AdoptionApplication.class))).thenReturn(1);
        AdoptionApplication application = new AdoptionApplication()
                .setPetId(10)
                .setAdoptionReason("喜欢小动物")
                .setPetExperience("有饲养经验");

        AdoptionApplication result = service.submitApplication(application);

        assertNotNull(result);
        assertEquals("pending", result.getStatus());
        assertEquals("pending", result.getFollowUpStatus());
        assertEquals("pending", result.getFollowUp7dStatus());
        assertEquals("pending", result.getFollowUp30dStatus());
        assertNotNull(result.getCreatedAt());
        assertNotNull(result.getUpdatedAt());
        verify(mapper).insert(application);
    }

    @Test
    void submitApplicationRejectsMissingPet() {
        AdoptionApplication application = new AdoptionApplication().setAdoptionReason("想领养");

        assertThrows(IllegalArgumentException.class, () -> service.submitApplication(application));
        verify(mapper, never()).insert(any(AdoptionApplication.class));
    }

    @Test
    void auditApplicationUpdatesStatusAndReviewer() {
        AdoptionApplication application = new AdoptionApplication().setId(1L).setStatus("pending");
        when(mapper.selectById(1L)).thenReturn(application);
        when(mapper.updateById(application)).thenReturn(1);

        boolean result = service.auditApplication(1L, true, "审核通过", 99);

        assertTrue(result);
        assertEquals("approved", application.getStatus());
        assertEquals("审核通过", application.getReviewNotes());
        assertEquals(99, application.getReviewedBy());
        assertNotNull(application.getReviewedAt());
    }

    @Test
    void cancelApplicationOnlyAllowsOwnerAndPendingStatus() {
        AdoptionApplication application = new AdoptionApplication()
                .setId(2L).setUserId(7).setStatus("pending");
        when(mapper.selectById(2L)).thenReturn(application);
        when(mapper.updateById(application)).thenReturn(1);

        assertFalse(service.cancelApplication(2L, 8));
        assertTrue(service.cancelApplication(2L, 7));
        assertEquals("cancelled", application.getStatus());
    }

    @Test
    void updateFollowUpStatusUpdatesSelectedField() {
        AdoptionApplication application = new AdoptionApplication().setId(3L);
        when(mapper.selectById(3L)).thenReturn(application);
        when(mapper.updateById(application)).thenReturn(1);

        assertTrue(service.updateFollowUpStatus(3L, "7d", "done"));

        assertEquals("done", application.getFollowUp7dStatus());
    }

    @Test
    void getLatestApplicationReturnsLatestForUserAndPet() {
        AdoptionApplication older = new AdoptionApplication()
                .setId(5L).setUserId(7).setPetId(10).setCreatedAt(LocalDateTime.now().minusDays(2));
        AdoptionApplication newer = new AdoptionApplication()
                .setId(6L).setUserId(7).setPetId(10).setCreatedAt(LocalDateTime.now());
        AdoptionApplication otherUser = new AdoptionApplication()
                .setId(7L).setUserId(8).setPetId(10).setCreatedAt(LocalDateTime.now().plusDays(1));
        AdoptionApplication cancelledLatest = new AdoptionApplication()
                .setId(8L).setUserId(7).setPetId(10).setStatus("cancelled")
                .setCreatedAt(LocalDateTime.now().plusDays(2));
        when(mapper.selectList(any())).thenReturn(List.of(older, newer, otherUser, cancelledLatest));

        AdoptionApplication result = service.getLatestApplication(7, 10);

        assertSame(newer, result);
    }

    @Test
    void processFollowUpRemindersMarksDueReminder() {
        AdoptionApplication application = new AdoptionApplication()
                .setId(4L)
                .setStatus("approved")
                .setFollowUpStatus("pending")
                .setFollowUp7dStatus("pending")
                .setFollowUp7dReminderTime(LocalDateTime.now().minusDays(1))
                .setFollowUp30dStatus("pending");
        when(mapper.selectList(any())).thenReturn(List.of(application));
        when(mapper.updateById(application)).thenReturn(1);

        int count = service.processFollowUpReminders();

        assertEquals(1, count);
        assertEquals("notified", application.getFollowUp7dStatus());
        verify(mapper).updateById(application);
    }
}
