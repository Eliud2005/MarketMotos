// src/models/VerificationRecord.ts
import {
  Schema,
  model,
  models,
  type Model,
  type HydratedDocument,
  Types,
} from 'mongoose';

export type VerificationStatus =
  | 'requested'
  | 'in_review'
  | 'approved'
  | 'rejected'
  | 'revoked'
  | 'expired';

export interface IInspectionForm {
  goodCondition: boolean;
  engineOk: boolean;
  brakesOk: boolean;
  tiresOk: boolean;
  lightsAndElectricalOk: boolean;
  observations: string;
}

export interface IVerificationRecord {
  _id: Types.ObjectId;
  motorcycleId: Types.ObjectId;
  sellerId: Types.ObjectId;
  workshopId: Types.ObjectId;
  mechanicId: Types.ObjectId;
  previousRecordId: Types.ObjectId | null;
  plateNumberSnapshot: string;
  identificationNumberSnapshot: string;
  workshopNameSnapshot: string;
  mechanicNameSnapshot: string;
  brandSnapshot: string;
  modelSnapshot: string;
  yearSnapshot: number;
  municipality: string;
  status: VerificationStatus;
  rejectionReason: string | null;
  inspectionForm: IInspectionForm;
  inspectionPhotos: string[];
  requestedAt: Date;
  verifiedAt: Date | null;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const InspectionFormSchema = new Schema<IInspectionForm>(
  {
    goodCondition: { type: Boolean, required: true },
    engineOk: { type: Boolean, required: true },
    brakesOk: { type: Boolean, required: true },
    tiresOk: { type: Boolean, required: true },
    lightsAndElectricalOk: { type: Boolean, required: true },
    observations: {
      type: String,
      required: [true, 'Las observaciones son obligatorias'],
      maxlength: [1000, 'Máximo 1000 caracteres'],
    },
  },
  { _id: false }
);

const VerificationRecordSchema = new Schema<IVerificationRecord>(
  {
    motorcycleId: {
      type: Schema.Types.ObjectId,
      ref: 'Moto',
      required: true,
    },
    sellerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    workshopId: {
      type: Schema.Types.ObjectId,
      ref: 'Workshop',
      required: true,
    },
    mechanicId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    previousRecordId: {
      type: Schema.Types.ObjectId,
      ref: 'VerificationRecord',
      default: null,
    },
    plateNumberSnapshot: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    identificationNumberSnapshot: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    workshopNameSnapshot: { type: String, required: true, trim: true },
    mechanicNameSnapshot: { type: String, required: true, trim: true },
    brandSnapshot: { type: String, required: true, trim: true },
    modelSnapshot: { type: String, required: true, trim: true },
    yearSnapshot: { type: Number, required: true },
    municipality: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['requested', 'in_review', 'approved', 'rejected', 'revoked', 'expired'],
      default: 'requested',
      required: true,
    },
    rejectionReason: {
      type: String,
      default: null,
      maxlength: [500, 'Máximo 500 caracteres'],
    },
    inspectionForm: { type: InspectionFormSchema, required: true },
    inspectionPhotos: {
      type: [String],
      default: [],
      validate: [(v: string[]) => v.length <= 12, 'Máximo 12 fotos de inspección'],
    },
    requestedAt: { type: Date, required: true, default: () => new Date() },
    verifiedAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
  },
  {
    collection: 'verification_records',
    timestamps: true,
    versionKey: false,
  }
);

// Índices
VerificationRecordSchema.index({ motorcycleId: 1, createdAt: -1 });
VerificationRecordSchema.index({ workshopId: 1, status: 1 });
VerificationRecordSchema.index({ mechanicId: 1, status: 1 });
VerificationRecordSchema.index({ sellerId: 1, status: 1 });
VerificationRecordSchema.index({ identificationNumberSnapshot: 1, status: 1 });
VerificationRecordSchema.index({ status: 1, verifiedAt: -1 });

// Validaciones cross-field — hook async sin next
VerificationRecordSchema.pre(
  'validate',
  async function (this: HydratedDocument<IVerificationRecord>) {
    // 1) Auto-set verifiedAt y expiresAt al aprobar
    if (this.status === 'approved') {
      if (!this.verifiedAt) this.verifiedAt = new Date();
      if (!this.expiresAt) {
        const exp = new Date(this.verifiedAt);
        exp.setDate(exp.getDate() + 90);
        this.expiresAt = exp;
      }
    }

    // 2) Motivo obligatorio si rechazado o revocado
    if (
      (this.status === 'rejected' || this.status === 'revoked') &&
      (!this.rejectionReason || this.rejectionReason.trim().length === 0)
    ) {
      throw new Error('El motivo es obligatorio cuando status es rejected o revoked');
    }
  }
);

export const VerificationRecord: Model<IVerificationRecord> =
  (models.VerificationRecord as Model<IVerificationRecord>) ||
  model<IVerificationRecord>('VerificationRecord', VerificationRecordSchema);