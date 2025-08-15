export interface MedicalMessage {
  messageId: number | string;
  patientId: number | string;
  doctorId:number | string;
  prescriptionId: number | string;
  sendTime: string;
  status: string;//“未读”或“已读”
}