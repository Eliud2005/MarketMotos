// scripts/setup-db.ts
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';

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

loadEnvLocal();

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ MONGODB_URI no encontrada en .env.local');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('✅ Conectado a:', mongoose.connection.name);

  const { User } = await import('../src/models/User');
  const { Workshop } = await import('../src/models/Workshop');
  const { Moto } = await import('../src/models/Moto');
  const { VerificationRecord } = await import('../src/models/VerificationRecord');
  const { Report } = await import('../src/models/Report');

  console.log('\n🔁 Creando colecciones e índices...');
  await User.syncIndexes();
  console.log('   ✔ users');
  await Workshop.syncIndexes();
  console.log('   ✔ workshops');
  await Moto.syncIndexes();
  console.log('   ✔ motos');
  await VerificationRecord.syncIndexes();
  console.log('   ✔ verification_records');
  await Report.syncIndexes();
  console.log('   ✔ reports');

  const db = mongoose.connection.db!;
  console.log('\n📊 Estado final:');
  for (const c of await db.listCollections().toArray()) {
    const idxs = await db.collection(c.name).indexes();
    console.log(`   • ${c.name} (${idxs.length} índices)`);
    for (const idx of idxs) {
      const keys = Object.entries(idx.key)
        .map(([k, v]) => `${k}:${v}`)
        .join(', ');
      const flags = [
        idx.unique ? 'unique' : '',
        idx.sparse ? 'sparse' : '',
        idx.partialFilterExpression ? 'partial' : '',
      ]
        .filter(Boolean)
        .join(', ');
      console.log(
        `       - ${idx.name}  [${keys}]${flags ? ` (${flags})` : ''}`
      );
    }
  }

  await mongoose.disconnect();
  console.log('\n🔌 Listo.');
}

main().catch((e) => {
  console.error('❌ Error:', e.message);
  process.exit(1);
});