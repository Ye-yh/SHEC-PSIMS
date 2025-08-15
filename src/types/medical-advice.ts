export interface MedicalAdvice {
  prescriptionId: number | string;
  patientId: number | string;
  recordId:number | string;
  name: string;
  medicationInfo: string;
  note: string;
  startDate: string;
  endDate: string;
  createTime: string;
  updateTime: string;
}