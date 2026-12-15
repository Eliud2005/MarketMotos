// src/models/User.ts
import {
  Schema,
  model,
  models,
  type Model,
  type HydratedDocument,
  Types,
} from 'mongoose';

export type UserRole = 'user' | 'mechanic' | 'admin' | 'superadmin';

export interface IUser {
  _id: Types.ObjectId;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  phone: string;
  role: UserRole;
  municipality: string;
  managedMunicipalities: string[];
  workshopId: Types.ObjectId | null;
  isActive: boolean;
  avatarUrl?: string | null;
  phoneVerified: boolean;
  acceptedTerms: boolean;
  acceptedTermsAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type PublicUser = Omit<IUser, 'passwordHash' | '_id'> & { _id: string };

const UserSchema = new Schema<IUser>(
  {
    firstName: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
      minlength: [2, 'El nombre debe tener al menos 2 caracteres'],
      maxlength: [40, 'El nombre no puede exceder 40 caracteres'],
    },
    lastName: {
      type: String,
      required: [true, 'El apellido es obligatorio'],
      trim: true,
      minlength: [2, 'El apellido debe tener al menos 2 caracteres'],
      maxlength: [40, 'El apellido no puede exceder 40 caracteres'],
    },
    email: {
      type: String,
      required: [true, 'El email es obligatorio'],
      trim: true,
      lowercase: true,
      unique: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email inválido'],
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    phone: {
      type: String,
      required: [true, 'El teléfono es obligatorio'],
      unique: true,
      trim: true,
      match: [/^\+52\d{10}$/, 'Teléfono debe estar en formato E.164 (+52XXXXXXXXXX)'],
    },
    role: {
      type: String,
      enum: {
        values: ['user', 'mechanic', 'admin', 'superadmin'],
        message: 'Rol inválido: {VALUE}',
      },
      default: 'user',
      required: true,
    },
    municipality: {
      type: String,
      required: [true, 'El municipio es obligatorio'],
      trim: true,
    },
    managedMunicipalities: {
      type: [String],
      default: [],
    },
    workshopId: {
      type: Schema.Types.ObjectId,
      ref: 'Workshop',
      default: null,
    },
    isActive: { type: Boolean, default: true },
    avatarUrl: { type: String, default: null },
    phoneVerified: { type: Boolean, default: false },
    acceptedTerms: {
      type: Boolean,
      required: [true, 'Debes aceptar los Términos y Condiciones'],
      default: false,
    },
    acceptedTermsAt: { type: Date, default: null },
  },
  {
    collection: 'users',
    timestamps: true,
    versionKey: false,
  }
);

// Índices
UserSchema.index({ workshopId: 1 }, { sparse: true });
UserSchema.index({ role: 1, isActive: 1 });
UserSchema.index({ municipality: 1 });

// Validaciones cross-field — hook async sin next
UserSchema.pre('validate', async function (this: HydratedDocument<IUser>) {
  // 1) workshopId solo para mechanics
  if (this.role === 'mechanic' && !this.workshopId) {
    throw new Error('Un mechanic debe tener workshopId');
  }
  if (this.role !== 'mechanic' && this.workshopId) {
    throw new Error('Solo los mechanics pueden tener workshopId');
  }

  // 2) managedMunicipalities solo para admin (>=1 municipio)
  if (this.role === 'admin') {
    if (!this.managedMunicipalities || this.managedMunicipalities.length === 0) {
      throw new Error('Un admin debe gestionar al menos un municipio');
    }
  } else {
    if (this.managedMunicipalities && this.managedMunicipalities.length > 0) {
      throw new Error('Solo los admin pueden tener managedMunicipalities');
    }
  }

  // 3) acceptedTermsAt debe establecerse al aceptar
  if (this.acceptedTerms && !this.acceptedTermsAt) {
    this.acceptedTermsAt = new Date();
  }
});

export const User: Model<IUser> =
  (models.User as Model<IUser>) || model<IUser>('User', UserSchema);