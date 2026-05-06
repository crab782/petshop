"""
HIS 系统相关测试数据 Fixtures

提供 HIS（医院信息系统）测试数据的创建、管理和清理功能。
"""

from datetime import datetime, timedelta
from decimal import Decimal
from typing import Any, Dict, List

import pytest

from tests.testdata.data_builder import TestDataBuilder
from tests.testdata.data_cleanup import cleanup_by_condition
from tests.testdata.data_manager import TestDataManager


@pytest.fixture(scope="function")
def test_his_patient() -> Dict[str, Any]:
    """
    创建 HIS 患者测试数据（function 作用域）

    每个测试函数都会创建一个新的 HIS 患者记录。

    Returns:
        Dict[str, Any]: 患者数据字典

    使用示例:
        def test_patient_management(test_his_patient):
            assert test_his_patient['name'] is not None
            assert test_his_patient['patient_no'] is not None
    """
    builder = TestDataBuilder()
    patient_data = {
        "patient_no": builder._generate_unique_string("PT", length=8).upper(),
        "name": builder._generate_unique_string("patient"),
        "id_card": f"1101011990010100{builder._counter % 100:02d}",
        "phone": builder._generate_phone(),
        "gender": "male",
        "birth_date": "1990-01-01",
        "age": 35,
        "blood_type": "A",
        "address": "患者地址 123 号",
        "emergency_contact": "紧急联系人",
        "emergency_phone": builder._generate_phone(),
        "medical_history": "无重大病史",
        "allergy_history": "无过敏史",
        "status": "active",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return patient_data


@pytest.fixture(scope="function")
def test_his_appointment() -> Dict[str, Any]:
    """
    创建 HIS 预约挂号测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 预约挂号数据字典

    使用示例:
        def test_appointment_creation(test_his_appointment):
            assert test_his_appointment['appointment_no'] is not None
            assert test_his_appointment['status'] == 'pending'
    """
    builder = TestDataBuilder()
    appointment_data = {
        "appointment_no": builder._generate_unique_string("APT", length=8).upper(),
        "patient_id": 1,
        "patient_name": "患者姓名",
        "department_id": 1,
        "department_name": "内科",
        "doctor_id": 1,
        "doctor_name": "医生姓名",
        "appointment_time": (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d %H:%M"),
        "registration_fee": Decimal("10.00"),
        "status": "pending",
        "symptoms": "头痛、发热",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return appointment_data


@pytest.fixture(scope="function")
def test_his_medical_record() -> Dict[str, Any]:
    """
    创建 HIS 病历记录测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 病历记录数据字典

    使用示例:
        def test_medical_record_creation(test_his_medical_record):
            assert test_his_medical_record['record_no'] is not None
            assert test_his_medical_record['chief_complaint'] is not None
    """
    builder = TestDataBuilder()
    record_data = {
        "record_no": builder._generate_unique_string("MR", length=10).upper(),
        "patient_id": 1,
        "patient_name": "患者姓名",
        "visit_no": builder._generate_unique_string("VISIT", length=8).upper(),
        "department_id": 1,
        "department_name": "内科",
        "doctor_id": 1,
        "doctor_name": "医生姓名",
        "chief_complaint": "主诉：头痛、发热 3 天",
        "present_illness": "现病史：患者 3 天前受凉后出现头痛、发热",
        "physical_examination": "体温 38.5℃，脉搏 80 次/分，呼吸 20 次/分，血压 120/80mmHg",
        "diagnosis": "上呼吸道感染",
        "treatment_plan": "多饮水，注意休息，对症治疗",
        "status": "completed",
        "visit_date": datetime.now().strftime("%Y-%m-%d"),
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return record_data


@pytest.fixture(scope="function")
def test_his_prescription() -> Dict[str, Any]:
    """
    创建 HIS 处方测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 处方数据字典

    使用示例:
        def test_prescription_creation(test_his_prescription):
            assert test_his_prescription['prescription_no'] is not None
    """
    builder = TestDataBuilder()
    prescription_data = {
        "prescription_no": builder._generate_unique_string("RX", length=8).upper(),
        "patient_id": 1,
        "patient_name": "患者姓名",
        "doctor_id": 1,
        "doctor_name": "医生姓名",
        "department_id": 1,
        "department_name": "内科",
        "diagnosis": "上呼吸道感染",
        "items": [
            {
                "drug_id": 1,
                "drug_name": "感冒灵颗粒",
                "specification": "10g*9 袋/盒",
                "quantity": 1,
                "unit": "盒",
                "usage": "口服",
                "frequency": "3 次/日",
                "days": 3,
                "price": Decimal("15.00"),
            },
            {
                "drug_id": 2,
                "drug_name": "布洛芬缓释胶囊",
                "规格": "0.3g*20 粒/盒",
                "quantity": 1,
                "unit": "盒",
                "usage": "口服",
                "frequency": "必要时",
                "days": 3,
                "price": Decimal("18.00"),
            },
        ],
        "total_amount": Decimal("33.00"),
        "status": "pending",
        "prescription_date": datetime.now().strftime("%Y-%m-%d"),
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return prescription_data


@pytest.fixture(scope="function")
def test_his_patient_batch() -> List[Dict[str, Any]]:
    """
    批量创建 HIS 患者测试数据（function 作用域）

    Returns:
        List[Dict[str, Any]]: 患者数据列表

    使用示例:
        def test_patient_batch(test_his_patient_batch):
            assert len(test_his_patient_batch) == 5
    """
    builder = TestDataBuilder()
    patients = []
    genders = ["male", "female"]
    blood_types = ["A", "B", "AB", "O"]

    for i in range(5):
        patients.append(
            {
                "patient_no": f"PT{i+1:08d}",
                "name": f"患者_{i + 1}",
                "id_card": f"11010119900101{i:02d}",
                "phone": builder._generate_phone(),
                "gender": genders[i % 2],
                "birth_date": "1990-01-01",
                "age": 30 + i,
                "blood_type": blood_types[i % 4],
                "status": "active",
            }
        )
    return patients


@pytest.fixture(scope="function")
def test_his_pending_appointment() -> Dict[str, Any]:
    """
    创建待就诊状态 HIS 预约挂号（function 作用域）

    Returns:
        Dict[str, Any]: 待就诊预约挂号数据字典
    """
    builder = TestDataBuilder()
    appointment_data = {
        "appointment_no": builder._generate_unique_string("APT", length=8).upper(),
        "patient_id": 1,
        "patient_name": "患者姓名",
        "department_id": 1,
        "department_name": "内科",
        "doctor_id": 1,
        "doctor_name": "医生姓名",
        "appointment_time": (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d %H:%M"),
        "registration_fee": Decimal("10.00"),
        "status": "pending",
        "symptoms": "咳嗽",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return appointment_data


@pytest.fixture(scope="function")
def test_his_confirmed_appointment() -> Dict[str, Any]:
    """
    创建已确认状态 HIS 预约挂号（function 作用域）

    Returns:
        Dict[str, Any]: 已确认预约挂号数据字典
    """
    builder = TestDataBuilder()
    appointment_data = {
        "appointment_no": builder._generate_unique_string("APT", length=8).upper(),
        "patient_id": 1,
        "patient_name": "患者姓名",
        "department_id": 2,
        "department_name": "外科",
        "doctor_id": 2,
        "doctor_name": "外科医生",
        "appointment_time": (datetime.now() - timedelta(hours=2)).strftime("%Y-%m-%d %H:%M"),
        "registration_fee": Decimal("15.00"),
        "status": "confirmed",
        "symptoms": "外伤",
        "confirmed_at": (datetime.now() - timedelta(hours=2)).strftime("%Y-%m-%d %H:%M"),
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return appointment_data


@pytest.fixture(scope="function")
def test_his_completed_appointment() -> Dict[str, Any]:
    """
    创建已完成状态 HIS 预约挂号（function 作用域）

    Returns:
        Dict[str, Any]: 已完成预约挂号数据字典
    """
    builder = TestDataBuilder()
    appointment_data = {
        "appointment_no": builder._generate_unique_string("APT", length=8).upper(),
        "patient_id": 1,
        "patient_name": "患者姓名",
        "department_id": 3,
        "department_name": "儿科",
        "doctor_id": 3,
        "doctor_name": "儿科医生",
        "appointment_time": (datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d %H:%M"),
        "registration_fee": Decimal("10.00"),
        "status": "completed",
        "symptoms": "感冒",
        "completed_at": (datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d %H:%M"),
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return appointment_data


@pytest.fixture(scope="function")
def test_his_cancelled_appointment() -> Dict[str, Any]:
    """
    创建已取消状态 HIS 预约挂号（function 作用域）

    Returns:
        Dict[str, Any]: 已取消预约挂号数据字典
    """
    builder = TestDataBuilder()
    appointment_data = {
        "appointment_no": builder._generate_unique_string("APT", length=8).upper(),
        "patient_id": 1,
        "patient_name": "患者姓名",
        "department_id": 1,
        "department_name": "内科",
        "doctor_id": 1,
        "doctor_name": "医生姓名",
        "appointment_time": (datetime.now() + timedelta(days=2)).strftime("%Y-%m-%d %H:%M"),
        "registration_fee": Decimal("10.00"),
        "status": "cancelled",
        "symptoms": "复查",
        "cancel_reason": "患者主动取消",
        "cancelled_at": datetime.now().isoformat(),
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return appointment_data


@pytest.fixture(scope="function")
def test_his_vip_patient() -> Dict[str, Any]:
    """
    创建 HIS VIP 患者测试数据（function 作用域）

    Returns:
        Dict[str, Any]: VIP 患者数据字典
    """
    builder = TestDataBuilder()
    patient_data = {
        "patient_no": builder._generate_unique_string("VIP", length=8).upper(),
        "name": builder._generate_unique_string("vip_patient"),
        "id_card": "110101198001010001",
        "phone": builder._generate_phone(),
        "gender": "female",
        "birth_date": "1980-01-01",
        "age": 45,
        "blood_type": "AB",
        "address": "VIP 患者地址",
        "emergency_contact": "紧急联系人",
        "emergency_phone": builder._generate_phone(),
        "patient_type": "vip",
        "status": "active",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return patient_data


@pytest.fixture(scope="function")
def test_his_inpatient() -> Dict[str, Any]:
    """
    创建 HIS 住院记录测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 住院记录数据字典
    """
    builder = TestDataBuilder()
    inpatient_data = {
        "admission_no": builder._generate_unique_string("ADM", length=8).upper(),
        "patient_id": 1,
        "patient_name": "患者姓名",
        "department_id": 1,
        "department_name": "内科",
        "ward_no": "301",
        "bed_no": "01",
        "admission_date": (datetime.now() - timedelta(days=5)).strftime("%Y-%m-%d"),
        "discharge_date": None,
        "diagnosis": "肺炎",
        "admission_diagnosis": "肺炎",
        "discharge_diagnosis": "肺炎治愈",
        "treatment_summary": "抗炎、对症治疗",
        "attending_doctor": "主治医生",
        "status": "admitted",
        "total_expense": Decimal("3500.00"),
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return inpatient_data


@pytest.fixture(scope="function")
def test_his_discharged_patient() -> Dict[str, Any]:
    """
    创建 HIS 出院患者测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 出院患者数据字典
    """
    builder = TestDataBuilder()
    inpatient_data = {
        "admission_no": builder._generate_unique_string("ADM", length=8).upper(),
        "patient_id": 2,
        "patient_name": "出院患者",
        "department_id": 2,
        "department_name": "外科",
        "ward_no": "501",
        "bed_no": "05",
        "admission_date": (datetime.now() - timedelta(days=10)).strftime("%Y-%m-%d"),
        "discharge_date": (datetime.now() - timedelta(days=2)).strftime("%Y-%m-%d"),
        "diagnosis": "阑尾炎切除术",
        "admission_diagnosis": "急性阑尾炎",
        "discharge_diagnosis": "阑尾炎治愈",
        "treatment_summary": "腹腔镜阑尾切除术，术后恢复良好",
        "attending_doctor": "外科医生",
        "status": "discharged",
        "total_expense": Decimal("8500.00"),
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return inpatient_data


@pytest.fixture(scope="function")
def test_his_examination() -> Dict[str, Any]:
    """
    创建 HIS 检查检验测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 检查检验数据字典
    """
    builder = TestDataBuilder()
    exam_data = {
        "examination_no": builder._generate_unique_string("EXAM", length=8).upper(),
        "patient_id": 1,
        "patient_name": "患者姓名",
        "examination_type": "blood",
        "examination_name": "血常规",
        "department_id": 1,
        "department_name": "检验科",
        "fee": Decimal("50.00"),
        "status": "pending",
        "clinical_diagnosis": "发热待查",
        "specimen": "静脉血",
        "result": None,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return exam_data


@pytest.fixture(scope="function")
def test_his_completed_examination() -> Dict[str, Any]:
    """
    创建已完成 HIS 检查检验测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 已完成检查检验数据字典
    """
    builder = TestDataBuilder()
    exam_data = {
        "examination_no": builder._generate_unique_string("EXAM", length=8).upper(),
        "patient_id": 1,
        "patient_name": "患者姓名",
        "examination_type": "xray",
        "examination_name": "胸部 X 光",
        "department_id": 3,
        "department_name": "放射科",
        "fee": Decimal("80.00"),
        "status": "completed",
        "clinical_diagnosis": "咳嗽待查",
        "result": "双肺纹理增粗，考虑支气管炎",
        "examined_at": (datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d %H:%M"),
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return exam_data


@pytest.fixture(scope="function")
def test_his_doctor() -> Dict[str, Any]:
    """
    创建 HIS 医生测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 医生数据字典
    """
    builder = TestDataBuilder()
    doctor_data = {
        "doctor_no": builder._generate_unique_string("DR", length=6).upper(),
        "name": builder._generate_unique_string("doctor"),
        "id_card": "110101198501010001",
        "phone": builder._generate_phone(),
        "gender": "male",
        "department_id": 1,
        "department_name": "内科",
        "title": "副主任医师",
        "specialty": "呼吸内科",
        "years_of_experience": 15,
        "status": "active",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return doctor_data


@pytest.fixture(scope="function")
def test_his_patient_with_cleanup(db_connection, test_his_patient) -> Dict[str, Any]:
    """
    创建 HIS 患者并自动清理（function 作用域）

    Args:
        db_connection: 数据库连接 fixture
        test_his_patient: 测试患者 fixture

    Returns:
        Dict[str, Any]: 患者数据字典
    """
    yield test_his_patient

    if db_connection and "patient_no" in test_his_patient:
        cleanup_by_condition("patient", f"patient_no = '{test_his_patient['patient_no']}'", db_connection)


@pytest.fixture(scope="function")
def test_his_data_manager() -> TestDataManager:
    """
    获取 HIS 数据管理器（function 作用域）

    Returns:
        TestDataManager: 数据管理器实例

    使用示例:
        def test_complex_his_scenario(test_his_data_manager):
            patient = test_his_data_manager.prepare_test_data('his_patient')
            test_his_data_manager.cleanup_all_test_data()
    """
    manager = TestDataManager()
    return manager


@pytest.fixture(scope="function")
def test_his_builder() -> TestDataBuilder:
    """
    获取 HIS 数据构建器（function 作用域）

    Returns:
        TestDataBuilder: 数据构建器实例

    使用示例:
        def test_custom_his_data(test_his_builder):
            patient = {
                'name': 'custom_patient',
                'patient_no': 'PT000001',
                'status': 'active'
            }
            assert patient['patient_no'] == 'PT000001'
    """
    return TestDataBuilder()


@pytest.fixture(scope="function")
def test_his_charge() -> Dict[str, Any]:
    """
    创建 HIS 收费记录测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 收费记录数据字典
    """
    builder = TestDataBuilder()
    charge_data = {
        "charge_no": builder._generate_unique_string("CHG", length=8).upper(),
        "patient_id": 1,
        "patient_name": "患者姓名",
        "visit_no": builder._generate_unique_string("VISIT", length=8).upper(),
        "department_id": 1,
        "department_name": "内科",
        "charge_type": "registration",
        "amount": Decimal("10.00"),
        "payment_method": "wechat",
        "status": "paid",
        "operator_id": 1,
        "operator_name": "收费员",
        "charged_at": datetime.now().isoformat(),
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return charge_data


@pytest.fixture(scope="function")
def test_his_department() -> Dict[str, Any]:
    """
    创建 HIS 科室测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 科室数据字典
    """
    builder = TestDataBuilder()
    dept_data = {
        "dept_no": builder._generate_unique_string("DEPT", length=4).upper(),
        "name": builder._generate_unique_string("department"),
        "description": "科室描述",
        "location": "门诊楼 3 层",
        "phone": builder._generate_phone(),
        "status": "active",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return dept_data
