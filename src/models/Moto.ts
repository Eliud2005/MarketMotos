// src/models/Moto.ts
import {
  Schema,
  model,
  models,
  type Model,
  type HydratedDocument,
  Types,
} from 'mongoose';

export type SaleStatus = 'draft' | 'available' | 'sold' | 'paused';

export interface IVerification {
  isVerified: boolean;
  badge: string | null;
  lastVerificationRecordId: Types.ObjectId | null;
  workshopId: Types.ObjectId | null;
  mechanicId: Types.ObjectId | null;
  verifiedAt: Date | null;
}

export interface IMoto {
  _id: Types.ObjectId;
  sellerId: Types.ObjectId;
  brand: string;
  model: string;
  year: number;
  plateNumber: string;
  identificationNumber: string;
  price: number;
  mileage: number;
  engineCc: number;
  features: string[];
  description: string;
  images: string[];
  municipality: string;
  saleStatus: SaleStatus;
  soldAt: Date | null;
  verification: IVerification;
  createdAt: Date;
  updatedAt: Date;
}

const VerificationSchema = new Schema<IVerification>(
  {
    isVerified: { type: Boolean, default: false },
    badge: { type: String, default: null },
    lastVerificationRecordId: {
      type: Schema.Types.ObjectId,
      ref: 'VerificationRecord',
      default: null,
    },
    workshopId: { type: Schema.Types.ObjectId, ref: 'Workshop', default: null },
    mechanicId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    verifiedAt: { type: Date, default: null },
  },
  { _id: false }
);

const MotoSchema = new Schema<IMoto>(
  {
    sellerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    brand: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    year: {
      type: Number,
      required: true,
      min: [1980, 'Año mínimo 1980'],
      max: [new Date().getFullYear() + 1, 'Año no puede ser futuro'],
    },
    plateNumber: {
      type: String,
      required: [true, 'La placa es obligatoria'],
      trim: true,
      uppercase: true,
      select: false,
    },
    identificationNumber: {
      type: String,
      required: [true, 'El NIV es obligatorio'],
      trim: true,
      uppercase: true,
      unique: true,
      select: false,
    },
    price: { type: Number, required: true, min: [1000, 'Precio mínimo 1000 MXN'] },
    mileage: { type: Number, required: true, min: 0 },
    engineCc: { type: Number, min: 50, max: 2000, default: 150 },
    features: {
      type: [String],
      default: [],
      validate: [(v: string[]) => v.length <= 20, 'Máximo 20 características'],
    },
    description: { type: String, required: true, maxlength: 1500 },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (v: string[]) => v.length <= 8,
        message: 'Máximo 8 fotos',
      },
    },
    municipality: { type: String, required: true, trim: true },
    saleStatus: {
      type: String,
      enum: ['draft', 'available', 'sold', 'paused'],
      default: 'draft',
    },
    soldAt: { type: Date, default: null },
    verification: { type: VerificationSchema, default: () => ({}) },
  },
  {
    collection: 'motos',
    timestamps: true,
    versionKey: false,
  }
);

// Índices
MotoSchema.index({ sellerId: 1, saleStatus: 1 });
MotoSchema.index({ saleStatus: 1, municipality: 1, price: 1 });
MotoSchema.index({ saleStatus: 1, year: -1 });
MotoSchema.index({ saleStatus: 1, 'verification.isVerified': -1 });
MotoSchema.index({ features: 1 });
MotoSchema.index({ brand: 1, model: 1 });
MotoSchema.index({ createdAt: -1 });

// Validaciones cross-field — hook async sin next
MotoSchema.pre('validate', async function (this: HydratedDocument<IMoto>) {
  // 1) Fotos: mínimo 1 cuando la moto está publicada
  if (this.saleStatus === 'available' && (!this.images || this.images.length < 1)) {
    throw new Error('Debe tener al menos 1 foto cuando la moto está publicada');
  }

  // 2) soldAt coherente con saleStatus
  if (this.saleStatus === 'sold') {
    if (!this.soldAt) this.soldAt = new Date();
  } else if (this.soldAt) {
    this.soldAt = null;
  }
});

export const Moto: Model<IMoto> =
  (models.Moto as Model<IMoto>) || model<IMoto>('Moto', MotoSchema);