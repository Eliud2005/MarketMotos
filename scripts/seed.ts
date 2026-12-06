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
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[m[1]]) process.env[m[1]] = val;
  }
}

async function main() {
  loadEnvLocal();
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('âŒ MONGODB_URI no encontrada en .env.local');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('âœ… Conectado a:', mongoose.connection.name);

  const { User } = await import('../src/models/User');
  const { Workshop } = await import('../src/models/Workshop');
  const { Moto } = await import('../src/models/Moto');
  const { VerificationRecord } = await import('../src/models/VerificationRecord');

  if (process.argv.includes('--reset')) {
    console.log('\nðŸ§¹ Borrando datos existentes...');
    await Moto.deleteMany({});
    await VerificationRecord.deleteMany({});
    await Workshop.deleteMany({});
    await User.deleteMany({});
    console.log('   âœ“ Colecciones vaciadas');
  }

  const passwordHash = await bcrypt.hash('password123', 12);

  // ============================================================
  // 1. ADMIN Y SUPERADMIN (necesarios para addedByAdminId)
  // ============================================================
  console.log('\nðŸ‘‘ Admin y superadmin...');

  async function upsertUser(data: any, label: string) {
    const existing = await User.findOne({ email: data.email });
    if (existing) {
      console.log(`   â†’ ${label} ya existÃ­a`);
      return existing;
    }
    const u = await User.create({ ...data, passwordHash });
    console.log(`   âœ“ ${label}`);
    return u;
  }

  const superadmin = await upsertUser(
    {
      firstName: 'Super',
      lastName: 'Admin',
      email: 'superadmin@marketmotos.mx',
      phone: '+529510000001',
      role: 'superadmin',
      municipality: 'Oaxaca de JuÃ¡rez',
      managedMunicipalities: [],
      workshopId: null,
    },
    'superadmin@marketmotos.mx'
  );

  const adminOcotlan = await upsertUser(
    {
      firstName: 'Ana',
      lastName: 'LÃ³pez',
      email: 'admin@marketmotos.mx',
      phone: '+529510000002',
      role: 'admin',
      municipality: 'OcotlÃ¡n de Morelos',
      managedMunicipalities: ['OcotlÃ¡n de Morelos', 'ZimatlÃ¡n de Ãlvarez'],
      workshopId: null,
    },
    'admin@marketmotos.mx'
  );

  // ============================================================
  // 2. TALLERES (van ANTES que los mecÃ¡nicos)
  // ============================================================
  console.log('\nðŸ”§ Talleres...');

  async function upsertWorkshop(data: any, label: string) {
    const existing = await Workshop.findOne({ name: data.name });
    if (existing) {
      console.log(`   â†’ ${label} ya existÃ­a`);
      return existing;
    }
    const w = await Workshop.create({ ...data, addedByAdminId: adminOcotlan._id });
    console.log(`   âœ“ ${label}`);
    return w;
  }

  const taller1 = await upsertWorkshop(
    {
      name: 'Taller MecÃ¡nico El PistÃ³n',
      municipality: 'ZimatlÃ¡n de Ãlvarez',
      address: 'Calle Hidalgo #45, Centro',
      phone: '+529511112233',
      whatsapp: '+529511112233',
      location: { type: 'Point', coordinates: [-96.7384, 16.8784] },
      services: ['verificaciÃ³n', 'cambio de aceite', 'diagnÃ³stico', 'frenos'],
      isVerified: true,
      isActive: true,
    },
    'Taller El PistÃ³n'
  );

  const taller2 = await upsertWorkshop(
    {
      name: 'Motos y Servicio del Valle',
      municipality: 'OcotlÃ¡n de Morelos',
      address: 'Av. Independencia #120',
      phone: '+529514445566',
      whatsapp: '+529514445566',
      location: { type: 'Point', coordinates: [-96.6722, 16.7956] },
      services: ['verificaciÃ³n', 'alineaciÃ³n', 'suspensiÃ³n'],
      isVerified: true,
      isActive: true,
    },
    'Motos del Valle'
  );

  await upsertWorkshop(
    {
      name: 'Taller Hermanos LÃ³pez',
      municipality: 'OcotlÃ¡n de Morelos',
      address: 'Calle Morelos #8',
      phone: '+529517778899',
      whatsapp: '+529517778899',
      location: { type: 'Point', coordinates: [-96.6689, 16.7944] },
      services: ['cambio de aceite', 'llantas'],
      isVerified: false,
      isActive: true,
    },
    'Taller Hermanos LÃ³pez'
  );

  // ============================================================
  // 3. MECÃNICOS (ya tienen workshopId disponible)
  // ============================================================
  console.log('\nðŸ”© MecÃ¡nicos...');

  const mecanico1 = await upsertUser(
    {
      firstName: 'Roberto',
      lastName: 'LÃ³pez',
      email: 'mecanico1@marketmotos.mx',
      phone: '+529510000003',
      role: 'mechanic',
      municipality: 'ZimatlÃ¡n de Ãlvarez',
      managedMunicipalities: [],
      workshopId: taller1._id,
    },
    'mecanico1@marketmotos.mx (Taller El PistÃ³n)'
  );

  const mecanico2 = await upsertUser(
    {
      firstName: 'Jorge',
      lastName: 'RamÃ­rez',
      email: 'mecanico2@marketmotos.mx',
      phone: '+529510000004',
      role: 'mechanic',
      municipality: 'OcotlÃ¡n de Morelos',
      managedMunicipalities: [],
      workshopId: taller2._id,
    },
    'mecanico2@marketmotos.mx (Motos del Valle)'
  );

  // ============================================================
  // 4. USUARIOS (vendedores)
  // ============================================================
  console.log('\nðŸ‘¤ Usuarios vendedores...');

  const eliud = await upsertUser(
    {
      firstName: 'Eliud',
      lastName: 'GarcÃ­a',
      email: 'eliud@marketmotos.mx',
      phone: '+529510000005',
      role: 'user',
      municipality: 'OcotlÃ¡n de Morelos',
      managedMunicipalities: [],
      workshopId: null,
    },
    'eliud@marketmotos.mx'
  );

  const maria = await upsertUser(
    {
      firstName: 'MarÃ­a',
      lastName: 'HernÃ¡ndez',
      email: 'maria@marketmotos.mx',
      phone: '+529510000006',
      role: 'user',
      municipality: 'OcotlÃ¡n de Morelos',
      managedMunicipalities: [],
      workshopId: null,
    },
    'maria@marketmotos.mx'
  );

  const carlos = await upsertUser(
    {
      firstName: 'Carlos',
      lastName: 'MÃ©ndez',
      email: 'carlos@marketmotos.mx',
      phone: '+529510000007',
      role: 'user',
      municipality: 'ZimatlÃ¡n de Ãlvarez',
      managedMunicipalities: [],
      workshopId: null,
    },
    'carlos@marketmotos.mx'
  );

  // ============================================================
  // 5. MOTOS
  // ============================================================
  console.log('\nðŸï¸  Motos...');

  async function upsertMoto(data: any, label: string) {
    const existing = await Moto.findOne({
      identificationNumber: data.identificationNumber,
    });
    if (existing) {
      console.log(`   â†’ ${label} ya existÃ­a`);
      return existing;
    }
    const m = await Moto.create(data);
    console.log(`   âœ“ ${label}`);
    return m;
  }

  const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/600`;

  const moto1 = await upsertMoto(
    {
      sellerId: eliud._id,
      brand: 'Honda',
      model: 'CB190R',
      year: 2022,
      plateNumber: '78XYZ9',
      identificationNumber: '9C2KC2200NR001001',
      price: 42000,
      mileage: 18500,
      engineCc: 190,
      features: ['ABS', 'arranque elÃ©ctrico', 'tablero digital'],
      description: 'Un solo dueÃ±o, servicios al dÃ­a en agencia. Papeles en regla.',
      images: [img('honda-cb190-1'), img('honda-cb190-2')],
      municipality: 'OcotlÃ¡n de Morelos',
      saleStatus: 'available',
      soldAt: null,
      verification: {
        isVerified: false,
        badge: null,
        lastVerificationRecordId: null,
        workshopId: null,
        mechanicId: null,
        verifiedAt: null,
      },
    },
    'Honda CB190R 2022 (Eliud)'
  );

  await upsertMoto(
    {
      sellerId: eliud._id,
      brand: 'Yamaha',
      model: 'FZ25',
      year: 2023,
      plateNumber: '45ABC1',
      identificationNumber: '9C2KC2200NR001002',
      price: 56000,
      mileage: 9200,
      engineCc: 250,
      features: ['ABS', 'inyecciÃ³n', 'LED'],
      description: 'Seminueva, prÃ¡cticamente nueva. Factura original.',
      images: [img('yamaha-fz25-1')],
      municipality: 'OcotlÃ¡n de Morelos',
      saleStatus: 'available',
      soldAt: null,
      verification: {
        isVerified: false,
        badge: null,
        lastVerificationRecordId: null,
        workshopId: null,
        mechanicId: null,
        verifiedAt: null,
      },
    },
    'Yamaha FZ25 2023 (Eliud)'
  );

  await upsertMoto(
    {
      sellerId: maria._id,
      brand: 'Italika',
      model: 'FT150',
      year: 2021,
      plateNumber: '12DEF3',
      identificationNumber: '9C2KC2200NR001003',
      price: 18500,
      mileage: 42000,
      engineCc: 150,
      features: ['arranque elÃ©ctrico', 'portaequipaje'],
      description: 'Ideal para trabajo diario. Servicios recientes.',
      images: [img('italika-ft150')],
      municipality: 'OcotlÃ¡n de Morelos',
      saleStatus: 'available',
      soldAt: null,
      verification: {
        isVerified: false,
        badge: null,
        lastVerificationRecordId: null,
        workshopId: null,
        mechanicId: null,
        verifiedAt: null,
      },
    },
    'Italika FT150 2021 (MarÃ­a)'
  );

  await upsertMoto(
    {
      sellerId: maria._id,
      brand: 'Bajaj',
      model: 'Pulsar NS200',
      year: 2023,
      plateNumber: '67GHI4',
      identificationNumber: '9C2KC2200NR001004',
      price: 48000,
      mileage: 6800,
      engineCc: 200,
      features: ['ABS', 'inyecciÃ³n', 'tablero digital'],
      description: 'Deportiva en perfecto estado. Sin detalles.',
      images: [img('bajaj-pulsar')],
      municipality: 'OcotlÃ¡n de Morelos',
      saleStatus: 'available',
      soldAt: null,
      verification: {
        isVerified: false,
        badge: null,
        lastVerificationRecordId: null,
        workshopId: null,
        mechanicId: null,
        verifiedAt: null,
      },
    },
    'Bajaj Pulsar NS200 2023 (MarÃ­a)'
  );

  await upsertMoto(
    {
      sellerId: carlos._id,
      brand: 'Honda',
      model: 'Cargo 150',
      year: 2020,
      plateNumber: '90JKL5',
      identificationNumber: '9C2KC2200NR001005',
      price: 28000,
      mileage: 35000,
      engineCc: 150,
      features: ['portaequipaje amplio', 'arranque elÃ©ctrico'],
      description: 'Moto de trabajo, ideal para reparto. Buen mantenimiento.',
      images: [img('honda-cargo')],
      municipality: 'ZimatlÃ¡n de Ãlvarez',
      saleStatus: 'available',
      soldAt: null,
      verification: {
        isVerified: false,
        badge: null,
        lastVerificationRecordId: null,
        workshopId: null,
        mechanicId: null,
        verifiedAt: null,
      },
    },
    'Honda Cargo 150 2020 (Carlos)'
  );

  await upsertMoto(
    {
      sellerId: carlos._id,
      brand: 'Suzuki',
      model: 'GN125',
      year: 2019,
      plateNumber: '23MNO6',
      identificationNumber: '9C2KC2200NR001006',
      price: 15000,
      mileage: 58000,
      engineCc: 125,
      features: [],
      description: 'Ya vendida. Excelente primer moto.',
      images: [img('suzuki-gn125')],
      municipality: 'ZimatlÃ¡n de Ãlvarez',
      saleStatus: 'sold',
      soldAt: new Date(),
      verification: {
        isVerified: false,
        badge: null,
        lastVerificationRecordId: null,
        workshopId: null,
        mechanicId: null,
        verifiedAt: null,
      },
    },
    'Suzuki GN125 2019 (Carlos, VENDIDA)'
  );

  await upsertMoto(
    {
      sellerId: eliud._id,
      brand: 'KTM',
      model: 'Duke 200',
      year: 2022,
      plateNumber: '34PQR7',
      identificationNumber: '9C2KC2200NR001007',
      price: 65000,
      mileage: 12000,
      engineCc: 200,
      features: ['ABS', 'modo sport', 'tablero TFT'],
      description: 'Naked deportiva, mantenimiento en agencia KTM.',
      images: [img('ktm-duke')],
      municipality: 'OcotlÃ¡n de Morelos',
      saleStatus: 'available',
      soldAt: null,
      verification: {
        isVerified: false,
        badge: null,
        lastVerificationRecordId: null,
        workshopId: null,
        mechanicId: null,
        verifiedAt: null,
      },
    },
    'KTM Duke 200 2022 (Eliud)'
  );

  // ============================================================
  // 6. VERIFICATION RECORD
  // ============================================================
  console.log('\nâœ… VerificationRecord...');

  const existingVR = await VerificationRecord.findOne({
    motorcycleId: moto1._id,
    status: 'approved',
  });

  if (!existingVR) {
    const vr = await VerificationRecord.create({
      motorcycleId: moto1._id,
      sellerId: eliud._id,
      workshopId: taller1._id,
      mechanicId: mecanico1._id,
      previousRecordId: null,
      plateNumberSnapshot: '78XYZ9',
      identificationNumberSnapshot: '9C2KC2200NR001001',
      workshopNameSnapshot: 'Taller MecÃ¡nico El PistÃ³n',
      mechanicNameSnapshot: 'Roberto LÃ³pez',
      brandSnapshot: 'Honda',
      modelSnapshot: 'CB190R',
      yearSnapshot: 2022,
      municipality: 'OcotlÃ¡n de Morelos',
      status: 'approved',
      rejectionReason: null,
      inspectionForm: {
        goodCondition: true,
        engineOk: true,
        brakesOk: true,
        tiresOk: true,
        lightsAndElectricalOk: true,
        observations:
          'Motor parejo, frenos y llantas en buen estado, sin fugas. Listo para la venta.',
      },
      inspectionPhotos: [img('inspection-1'), img('inspection-2')],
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
    console.log('   âœ“ VerificationRecord aprobado para Honda CB190R');
    console.log('   âœ“ Moto marcada como VERIFICADA');
  } else {
    console.log('   â†’ VerificationRecord ya existÃ­a');
  }

  // ============================================================
  // RESUMEN
  // ============================================================
  const counts = {
    users: await User.countDocuments(),
    workshops: await Workshop.countDocuments(),
    motos: await Moto.countDocuments(),
    verificationRecords: await VerificationRecord.countDocuments(),
  };

  console.log('\nðŸ“Š Estado de la base:');
  console.log(`   users: ${counts.users}`);
  console.log(`   workshops: ${counts.workshops}`);
  console.log(`   motos: ${counts.motos}`);
  console.log(`   verification_records: ${counts.verificationRecords}`);

  console.log('\nðŸ”‘ Credenciales de prueba (contraseÃ±a: password123):');
  console.log('   superadmin@marketmotos.mx   â†’ superadmin');
  console.log('   admin@marketmotos.mx        â†’ admin (OcotlÃ¡n + ZimatlÃ¡n)');
  console.log('   mecanico1@marketmotos.mx    â†’ mechanic (Taller El PistÃ³n)');
  console.log('   mecanico2@marketmotos.mx    â†’ mechanic (Motos del Valle)');
  console.log('   eliud@marketmotos.mx        â†’ user (3 motos publicadas)');
  console.log('   maria@marketmotos.mx        â†’ user (2 motos publicadas)');
  console.log('   carlos@marketmotos.mx       â†’ user (1 disponible + 1 vendida)');

  await mongoose.disconnect();
  console.log('\nðŸ”Œ Listo.');
}

main().catch((e) => {
  console.error('âŒ Error:', e.message);
  if (e.errors) {
    for (const [field, err] of Object.entries(e.errors)) {
      console.error(`   - ${field}: ${(err as any).message}`);
    }
  }
  process.exit(1);
});