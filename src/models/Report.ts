// src/models/Report.ts
import {
  Schema,
  model,
  models,
  type Model,
  type HydratedDocument,
  Types,
} from 'mongoose';

export type ReportStatus =
  | 'open'
  | 'in_review'
  | 'resolved_favor_reporter'
  | 'resolved_favor_reported'
  | 'resolved_neutral'
  | 'dismissed';

export type ReportCategory =
  | 'mechanical_issue'
  | 'verification_fraud'
  | 'misrepresentation'
  | 'no_show'
  | 'harassment'
  | 'other';

export type ReportPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface IReport {
  _id: Types.ObjectId;
  motorcycleId: Types.ObjectId;
  verificationRecordId: Types.ObjectId | null;
  reportedByUserId: Types.ObjectId;
  reportedUserId: Types.ObjectId | null;
  workshopId: Types.ObjectId | null;
  mechanicId: Types.ObjectId | null;
  category: ReportCategory;
  reason: string;
  description: string;
  evidencePhotos: string[];
  status: ReportStatus;
  priority: ReportPriority;
  municipality: string;
  resolvedByAdminId: Types.ObjectId | null;
  adminResolutionNotes: string | null;
  resolvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ReportSchema = new Schema<IReport>(
  {
    motorcycleId: {
      type: Schema.Types.ObjectId,
      ref: 'Moto',
      required: true,
    },
    verificationRecordId: {
      type: Schema.Types.ObjectId,
      ref: 'VerificationRecord',
      default: null,
    },
    reportedByUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reportedUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    workshopId: {
      type: Schema.Types.ObjectId,
      ref: 'Workshop',
      default: null,
    },
    mechanicId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    category: {
      type: String,
      enum: [
        'mechanical_issue',
        'verification_fraud',
        'misrepresentation',
        'no_show',
        'harassment',
        'other',
      ],
      required: true,
    },
    reason: {
      type: String,
      required: [true, 'El motivo es obligatorio'],
      trim: true,
      maxlength: [200, 'Máximo 200 caracteres'],
    },
    description: {
      type: String,
      required: [true, 'La descripción es obligatoria'],
      trim: true,
      minlength: [30, 'Mínimo 30 caracteres'],
      maxlength: [2000, 'Máximo 2000 caracteres'],
    },
    evidencePhotos: {
      type: [String],
      default: [],
      validate: [(v: string[]) => v.length <= 10, 'Máximo 10 fotos de evidencia'],
    },
    status: {
      type: String,
      enum: [
        'open',
        'in_review',
        'resolved_favor_reporter',
        'resolved_favor_reported',
        'resolved_neutral',
        'dismissed',
      ],
      default: 'open',
      required: true,
    },
    priority: {
      type: String,
      enum: ['low', 'normal', 'high', 'urgent'],
      default: 'normal',
      required: true,
    },
    municipality: { type: String, required: true, trim: true },
    resolvedByAdminId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    adminResolutionNotes: {
      type: String,
      default: null,
      maxlength: [2000, 'Máximo 2000 caracteres'],
    },
    resolvedAt: { type: Date, default: null },
  },
  {
    collection: 'reports',
    timestamps: true,
    versionKey: false,
  }
);

// Índices
ReportSchema.index({ status: 1, priority: -1, createdAt: 1 });
ReportSchema.index({ motorcycleId: 1, status: 1 });
ReportSchema.index({ verificationRecordId: 1 });
ReportSchema.index({ workshopId: 1, status: 1 });
ReportSchema.index({ mechanicId: 1, status: 1 });
ReportSchema.index({ reportedUserId: 1, createdAt: -1 });
ReportSchema.index(
  { reportedByUserId: 1, motorcycleId: 1, category: 1 },
  { unique: true, partialFilterExpression: { status: 'open' } }
);

// Validaciones cross-field — hook async sin next
ReportSchema.pre('validate', async function (this: HydratedDocument<IReport>) {
  // 1) Al menos un sujeto reportado
  const subjects = [this.reportedUserId, this.workshopId, this.mechanicId].filter(
    Boolean
  );
  if (subjects.length === 0) {
    throw new Error(
      'El reporte debe señalar al menos a un usuario, taller o mecánico'
    );
  }

  // 2) resolvedAt coherente con status
  const isClosing = this.status !== 'open' && this.status !== 'in_review';
  if (isClosing && !this.resolvedAt) {
    this.resolvedAt = new Date();
  }
  if (!isClosing && this.resolvedAt) {
    this.resolvedAt = null;
  }

  // 3) Notas obligatorias al cerrar
  if (
    isClosing &&
    (!this.adminResolutionNotes || this.adminResolutionNotes.trim().length === 0)
  ) {
    throw new Error(
      'Las notas de resolución son obligatorias cuando el reporte se cierra'
    );
  }
});

export const Report: Model<IReport> =
  (models.Report as Model<IReport>) || model<IReport>('Report', ReportSchema);