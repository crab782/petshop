package com.petshop.service.impl;

import com.petshop.entity.MedicalRecord;
import com.petshop.entity.MedicalRecordAttachment;
import com.petshop.service.impl.MedicalRecordServiceImpl;


import com.petshop.service.MedicalRecordService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;

@Service
public class MedicalRecordServiceImpl implements MedicalRecordService {

    @Override
    public MedicalRecord create(MedicalRecord medicalRecord) {
        return null;
    }

    @Override
    public MedicalRecord getById(Integer id) {
        return null;
    }

    @Override
    public MedicalRecord update(MedicalRecord medicalRecord) {
        return null;
    }

    @Override
    public void delete(Integer id) {
        // TODO: implement
    }

    @Override
    public IPage<MedicalRecord> getByPetId(Integer petId, Page<MedicalRecord> page) {
        return new Page<>();
    }

    @Override
    public List<MedicalRecord> getByDoctorId(Integer doctorId) {
        return List.of();
    }

    @Override
    public MedicalRecord getByAppointmentId(Integer appointmentId) {
        return null;
    }

    @Override
    public MedicalRecord updateSoapNotes(Integer recordId, String soapNotes) {
        return null;
    }

    @Override
    public MedicalRecordAttachment addAttachment(Integer recordId, String fileUrl, String fileType, String description) {
        return null;
    }

    @Override
    public List<MedicalRecordAttachment> getAttachments(Integer recordId) {
        return List.of();
    }

    @Override
    public void deleteAttachment(Integer attachmentId) {
        // TODO: implement
    }

    @Override
    public MedicalRecord createFromTemplate(Integer templateId, Integer appointmentId, Integer petId, Integer doctorId) {
        return null;
    }

    @Override
    public List<MedicalRecord> getTimelineByPetId(Integer petId) {
        return List.of();
    }

    @Override
    public MedicalRecord complete(Integer recordId) {
        return null;
    }

    @Override
    public MedicalRecord archive(Integer recordId) {
        return null;
    }
}
