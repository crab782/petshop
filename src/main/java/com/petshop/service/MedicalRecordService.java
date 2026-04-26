package com.petshop.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.MedicalRecord;
import com.petshop.entity.MedicalRecordAttachment;

import java.util.List;

public interface MedicalRecordService {

    MedicalRecord create(MedicalRecord medicalRecord);

    MedicalRecord getById(Integer id);

    MedicalRecord update(MedicalRecord medicalRecord);

    void delete(Integer id);

    IPage<MedicalRecord> getByPetId(Integer petId, Page<MedicalRecord> page);

    List<MedicalRecord> getByDoctorId(Integer doctorId);

    MedicalRecord getByAppointmentId(Integer appointmentId);

    MedicalRecord updateSoapNotes(Integer recordId, String soapNotes);

    MedicalRecordAttachment addAttachment(Integer recordId, String fileUrl, String fileType, String description);

    List<MedicalRecordAttachment> getAttachments(Integer recordId);

    void deleteAttachment(Integer attachmentId);

    MedicalRecord createFromTemplate(Integer templateId, Integer appointmentId, Integer petId, Integer doctorId);

    List<MedicalRecord> getTimelineByPetId(Integer petId);

    MedicalRecord complete(Integer recordId);

    MedicalRecord archive(Integer recordId);
}
