// scripts/seed.ts
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  let content = fs.readFileSync(envPath, 'utf-8');
  if (content.charCodeAt(0) === 0xfeff) content = content.slice(1);
  for (const line of content.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let val = m[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
    if (!process.env[m[1]]) process.env[m[1]] = val;
  }
}

async function main() {
  loadEnvLocal();
  const uri = process.env.MONGODB_URI;
  if (!uri) { console.error('MONGODB_URI no encontrada'); process.exit(1); }

  await mongoose.connect(uri);
  console.log('Conectado a:', mongoose.connection.name);

  const { User } = await import('../src/models/User');
  const { Workshop } = await import('../src/models/Workshop');
  const { Moto } = await import('../src/models/Moto');
  const { VerificationRecord } = await import('../src/models/VerificationRecord');

  if (process.argv.includes('--reset')) {
    console.log('Borrando datos existentes...');
    await Moto.deleteMany({});
    await VerificationRecord.deleteMany({});
    await Workshop.deleteMany({});
    await User.deleteMany({});
    console.log('Colecciones vaciadas');
  }

  const passwordHash = await bcrypt.hash('password123', 12);

  async function upsertUser(data: any, label: string) {
    const existing = await User.findOne({ email: data.email });
    if (existing) { console.log('-> ' + label + ' ya existia'); return existing; }
    const u = await User.create({ ...data, passwordHash });
    console.log('OK ' + label);
    return u;
  }

  const superadmin = await upsertUser({
    firstName: 'Super', lastName: 'Admin',
    email: 'superadmin@marketmotos.mx', phone: '+529510000001',
    role: 'superadmin', municipality: 'Oaxaca de Juarez',
    managedMunicipalities: [], workshopId: null,
  }, 'superadmin@marketmotos.mx');

  const adminOcotlan = await upsertUser({
    firstName: 'Ana', lastName: 'Lopez',
    email: 'admin@marketmotos.mx', phone: '+529510000002',
    role: 'admin', municipality: 'Ocotlan de Morelos',
    managedMunicipalities: ['Ocotlan de Morelos', 'Zimatlan de Alvarez'],
    workshopId: null,
  }, 'admin@marketmotos.mx');

  const taller1 = await Workshop.findOne({ name: 'Taller Mecanico El Piston' }) ?? await Workshop.create({
    name: 'Taller Mecanico El Piston',
    municipality: 'Zimatlan de Alvarez',
    address: 'Calle Hidalgo #45, Centro',
    phone: '+529511112233', whatsapp: '+529511112233',
    location: { type: 'Point', coordinates: [-96.7384, 16.8784] },
    services: ['verificacion', 'cambio de aceite', 'diagnostico', 'frenos'],
    isVerified: true, isActive: true,
    addedByAdminId: adminOcotlan._id,
  });
  console.log('OK Taller El Piston');

  const taller2 = await Workshop.findOne({ name: 'Motos y Servicio del Valle' }) ?? await Workshop.create({
    name: 'Motos y Servicio del Valle',
    municipality: 'Ocotlan de Morelos',
    address: 'Av. Independencia #120',
    phone: '+529514445566', whatsapp: '+529514445566',
    location: { type: 'Point', coordinates: [-96.6722, 16.7956] },
    services: ['verificacion', 'alineacion', 'suspension'],
    isVerified: true, isActive: true,
    addedByAdminId: adminOcotlan._id,
  });
  console.log('OK Motos del Valle');

  await Workshop.findOne({ name: 'Taller Hermanos Lopez' }) ?? await Workshop.create({
    name: 'Taller Hermanos Lopez',
    municipality: 'Ocotlan de Morelos',
    address: 'Calle Morelos #8',
    phone: '+529517778899', whatsapp: '+529517778899',
    location: { type: 'Point', coordinates: [-96.6689, 16.7944] },
    services: ['cambio de aceite', 'llantas'],
    isVerified: false, isActive: true,
    addedByAdminId: adminOcotlan._id,
  });
  console.log('OK Taller Hermanos Lopez');

  const mecanico1 = await upsertUser({
    firstName: 'Roberto', lastName: 'Lopez',
    email: 'mecanico1@marketmotos.mx', phone: '+529510000003',
    role: 'mechanic', municipality: 'Zimatlan de Alvarez',
    managedMunicipalities: [], workshopId: taller1._id,
  }, 'mecanico1@marketmotos.mx');

  const mecanico2 = await upsertUser({
    firstName: 'Jorge', lastName: 'Ramirez',
    email: 'mecanico2@marketmotos.mx', phone: '+529510000004',
    role: 'mechanic', municipality: 'Ocotlan de Morelos',
    managedMunicipalities: [], workshopId: taller2._id,
  }, 'mecanico2@marketmotos.mx');

  const eliud = await upsertUser({
    firstName: 'Eliud', lastName: 'Garcia',
    email: 'eliud@marketmotos.mx', phone: '+529510000005',
    role: 'user', municipality: 'Ocotlan de Morelos',
    managedMunicipalities: [], workshopId: null,
  }, 'eliud@marketmotos.mx');

  const maria = await upsertUser({
    firstName: 'Maria', lastName: 'Hernandez',
    email: 'maria@marketmotos.mx', phone: '+529510000006',
    role: 'user', municipality: 'Ocotlan de Morelos',
    managedMunicipalities: [], workshopId: null,
  }, 'maria@marketmotos.mx');

  const carlos = await upsertUser({
    firstName: 'Carlos', lastName: 'Mendez',
    email: 'carlos@marketmotos.mx', phone: '+529510000007',
    role: 'user', municipality: 'Zimatlan de Alvarez',
    managedMunicipalities: [], workshopId: null,
  }, 'carlos@marketmotos.mx');

  const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/600`;

  const moto1 = await Moto.findOne({ identificationNumber: '9C2KC2200NR001001' }) ?? await Moto.create({
    sellerId: eliud._id, brand: 'Honda', model: 'CB190R', year: 2022,
    plateNumber: '78XYZ9', identificationNumber: '9C2KC2200NR001001',
    price: 42000, mileage: 18500, engineCc: 190,
    features: ['ABS', 'arranque electrico', 'tablero digital'],
    description: 'Un solo dueno, servicios al dia en agencia.',
    images: [img('honda-cb190-1'), img('honda-cb190-2')],
    municipality: 'Ocotlan de Morelos', saleStatus: 'available', soldAt: null,
    verification: { isVerified: false, badge: null, lastVerificationRecordId: null, workshopId: null, mechanicId: null, verifiedAt: null },
  });
  console.log('OK Honda CB190R');

  await Moto.findOne({ identificationNumber: '9C2KC2200NR001002' }) ?? await Moto.create({
    sellerId: eliud._id, brand: 'Yamaha', model: 'FZ25', year: 2023,
    plateNumber: '45ABC1', identificationNumber: '9C2KC2200NR001002',
    price: 56000, mileage: 9200, engineCc: 250,
    features: ['ABS', 'inyeccion', 'LED'],
    description: 'Seminueva, practicamente nueva.',
    images: [img('yamaha-fz25')], municipality: 'Ocotlan de Morelos',
    saleStatus: 'available', soldAt: null,
    verification: { isVerified: false, badge: null, lastVerificationRecordId: null, workshopId: null, mechanicId: null, verifiedAt: null },
  });
  console.log('OK Yamaha FZ25');

  await Moto.findOne({ identificationNumber: '9C2KC2200NR001003' }) ?? await Moto.create({
    sellerId: maria._id, brand: 'Italika', model: 'FT150', year: 2021,
    plateNumber: '12DEF3', identificationNumber: '9C2KC2200NR001003',
    price: 18500, mileage: 42000, engineCc: 150,
    features: ['arranque electrico', 'portaequipaje'],
    description: 'Ideal para trabajo diario.',
    images: [img('italika-ft150')], municipality: 'Ocotlan de Morelos',
    saleStatus: 'available', soldAt: null,
    verification: { isVerified: false, badge: null, lastVerificationRecordId: null, workshopId: null, mechanicId: null, verifiedAt: null },
  });
  console.log('OK Italika FT150');

  await Moto.findOne({ identificationNumber: '9C2KC2200NR001004' }) ?? await Moto.create({
    sellerId: maria._id, brand: 'Bajaj', model: 'Pulsar NS200', year: 2023,
    plateNumber: '67GHI4', identificationNumber: '9C2KC2200NR001004',
    price: 48000, mileage: 6800, engineCc: 200,
    features: ['ABS', 'inyeccion', 'tablero digital'],
    description: 'Deportiva en perfecto estado.',
    images: [img('bajaj-pulsar')], municipality: 'Ocotlan de Morelos',
    saleStatus: 'available', soldAt: null,
    verification: { isVerified: false, badge: null, lastVerificationRecordId: null, workshopId: null, mechanicId: null, verifiedAt: null },
  });
  console.log('OK Bajaj Pulsar');

  await Moto.findOne({ identificationNumber: '9C2KC2200NR001005' }) ?? await Moto.create({
    sellerId: carlos._id, brand: 'Honda', model: 'Cargo 150', year: 2020,
    plateNumber: '90JKL5', identificationNumber: '9C2KC2200NR001005',
    price: 28000, mileage: 35000, engineCc: 150,
    features: ['portaequipaje amplio', 'arranque electrico'],
    description: 'Moto de trabajo, ideal para reparto.',
    images: [img('honda-cargo')], municipality: 'Zimatlan de Alvarez',
    saleStatus: 'available', soldAt: null,
    verification: { isVerified: false, badge: null, lastVerificationRecordId: null, workshopId: null, mechanicId: null, verifiedAt: null },
  });
  console.log('OK Honda Cargo 150');

  await Moto.findOne({ identificationNumber: '9C2KC2200NR001006' }) ?? await Moto.create({
    sellerId: carlos._id, brand: 'Suzuki', model: 'GN125', year: 2019,
    plateNumber: '23MNO6', identificationNumber: '9C2KC2200NR001006',
    price: 15000, mileage: 58000, engineCc: 125,
    features: [], description: 'Ya vendida. Excelente primer moto.',
    images: [img('suzuki-gn125')], municipality: 'Zimatlan de Alvarez',
    saleStatus: 'sold', soldAt: new Date(),
    verification: { isVerified: false, badge: null, lastVerificationRecordId: null, workshopId: null, mechanicId: null, verifiedAt: null },
  });
  console.log('OK Suzuki GN125 (vendida)');

  await Moto.findOne({ identificationNumber: '9C2KC2200NR001007' }) ?? await Moto.create({
    sellerId: eliud._id, brand: 'KTM', model: 'Duke 200', year: 2022,
    plateNumber: '34PQR7', identificationNumber: '9C2KC2200NR001007',
    price: 65000, mileage: 12000, engineCc: 200,
    features: ['ABS', 'modo sport', 'tablero TFT'],
    description: 'Naked deportiva, mantenimiento en agencia KTM.',
    images: [img('ktm-duke')], municipality: 'Ocotlan de Morelos',
    saleStatus: 'available', soldAt: null,
    verification: { isVerified: false, badge: null, lastVerificationRecordId: null, workshopId: null, mechanicId: null, verifiedAt: null },
  });
  console.log('OK KTM Duke 200');

  const existingVR = await VerificationRecord.findOne({ motorcycleId: moto1._id, status: 'approved' });
  if (!existingVR) {
    const vr = await VerificationRecord.create({
      motorcycleId: moto1._id, sellerId: eliud._id,
      workshopId: taller1._id, mechanicId: mecanico1._id,
      previousRecordId: null,
      plateNumberSnapshot: '78XYZ9',
      identificationNumberSnapshot: '9C2KC2200NR001001',
      workshopNameSnapshot: 'Taller Mecanico El Piston',
      mechanicNameSnapshot: 'Roberto Lopez',
      brandSnapshot: 'Honda', modelSnapshot: 'CB190R', yearSnapshot: 2022,
      municipality: 'Ocotlan de Morelos',
      status: 'approved', rejectionReason: null,
      inspectionForm: {
        goodCondition: true, engineOk: true, brakesOk: true,
        tiresOk: true, lightsAndElectricalOk: true,
        observations: 'Motor parejo, frenos y llantas en buen estado.',
      },
      inspectionPhotos: [img('inspection-1')],
      requestedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      verifiedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    });
    await Moto.findByIdAndUpdate(moto1._id, {
      $set: {
        'verification.isVerified': true,
        'verification.badge': 'VERIFICADA_TALLER',
        'verification.lastVerificationRecordId': vr._id,
        'verification.workshopId': taller1._id,
        'verification.mechanicId': mecanico1._id,
        'verification.verifiedAt': vr.verifiedAt,
      },
    });
    console.log('OK VerificationRecord + Honda verificada');
  }

  console.log('');
  console.log('Cuentas (password123):');
  console.log('  superadmin@marketmotos.mx');
  console.log('  admin@marketmotos.mx');
  console.log('  mecanico1@marketmotos.mx');
  console.log('  mecanico2@marketmotos.mx');
  console.log('  eliud@marketmotos.mx');
  console.log('  maria@marketmotos.mx');
  console.log('  carlos@marketmotos.mx');

  await mongoose.disconnect();
  console.log('Listo.');
}

main().catch((e) => {
  console.error('Error:', e.message);
  if (e.errors) for (const [f, err] of Object.entries(e.errors)) console.error('  -', f, (err as any).message);
  process.exit(1);
});