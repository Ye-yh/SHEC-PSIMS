export interface MedicalRecordFormData {
    recordId: number | string;
    patientId: number | string;
    name: string;
    gender: string;
    age: string;
    diagnosis: string;
    treatmentPlan: string;
    createTime: string;
    updateTime: string;
}