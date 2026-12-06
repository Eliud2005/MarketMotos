// src/models/Workshop.ts
import { Schema, model, models, type Model, Types } from 'mongoose';

export interface IGeoPoint {
  type: 'Point';
  coordinates: [number, number]; // [longitud, latitud]
}

export interface IWorkshop {
  _id: Types.ObjectId;
  name: string;
  municipality: string;
  address: string;
  phone: string;
  whatsapp: string;
  location: IGeoPoint;
  services: string[];
  isVerified: boolean;
  addedByAdminId: Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const GeoPointSchema = new Schema<IGeoPoint>(
  {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
      required: true,
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (v: number[]) =>
          Array.isArray(v) &&
          v.length === 2 &&
          v[0] >= -180 &&
          v[0] <= 180 && // longitud
          v[1] >= -90 &&
          v[1] <= 90, // latitud
        message: 'coordinates debe ser [longitud, latitud]',
      },
    },
  },
  { _id: false }
);

const WorkshopSchema = new Schema<IWorkshop>(
  {
    name: {
      type: String,
      required: [true, 'El nombre del taller es obligatorio'],
      trim: true,
      minlength: [2, 'Mínimo 2 caracteres'],
      maxlength: [100, 'Máximo 100 caracteres'],
    },
    municipality: {
      type: String,
      required: [true, 'El municipio es obligatorio'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'La dirección es obligatoria'],
      trim: true,
      maxlength: [200, 'Máximo 200 caracteres'],
    },
    phone: {
      type: String,
      required: [true, 'El teléfono es obligatorio'],
      trim: true,
      match: [/^\+52\d{10}$/, 'Teléfono E.164 (+52XXXXXXXXXX)'],
    },
    whatsapp: {
      type: String,
      required: [true, 'El WhatsApp es obligatorio'],
      trim: true,
      match: [/^\+52\d{10}$/, 'WhatsApp E.164 (+52XXXXXXXXXX)'],
    },
    location: {
      type: GeoPointSchema,
      required: true,
    },
    services: {
      type: [String],
      default: [],
      validate: [(v: string[]) => v.length <= 20, 'Máximo 20 servicios'],
    },
    isVerified: { type: Boolean, default: false },
    addedByAdminId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isActive: { type: Boolean, default: true },
  },
  {
    collection: 'workshops',
    timestamps: true,
    versionKey: false,
  }
);

// Índices
WorkshopSchema.index({ location: '2dsphere' });
WorkshopSchema.index({ isVerified: 1, isActive: 1 });
WorkshopSchema.index({ municipality: 1, isActive: 1 });
WorkshopSchema.index({ addedByAdminId: 1 });

export const Workshop: Model<IWorkshop> =
  (models.Workshop as Model<IWorkshop>) ||
  model<IWorkshop>('Workshop', WorkshopSchema);