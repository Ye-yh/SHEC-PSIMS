export interface HealthRecordFormData {
  healthRecordId: number | string;
  patientId: number | string;
  name: string;
  gender: string;
  age: string;
  birthDate: string;
  idNumber: string;
  contactNumber: string;
  address: string;
  familyMedicalHistory: string;
  allergyHistory: string;
  pastMedicalHistory: string;
  height: string;
  weight: string;
  bloodPressure: string;
  heartRate: string;
  admissionDate: string;//入院时间
  dischargeDate: string;//出院时间
  status: string;//状态：住院中/已出院/转院
  createDate: string;
  updateDate: string;
}