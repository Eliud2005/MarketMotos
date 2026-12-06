// test-connection.mjs
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Cargar explícitamente el archivo de Next.js
dotenv.config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ No se encontró MONGODB_URI en .env.local');
  console.error('   Archivo actual:', process.cwd() + '\\.env.local');
  process.exit(1);
}

async function test() {
  try {
    console.log('🔌 Conectando a MongoDB Atlas...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ ¡Conexión exitosa a MongoDB Atlas!');
    console.log(`   Estado de la conexión: ${mongoose.connection.readyState}`); // 1 = conectado

    const db = mongoose.connection.db;
    if (!db) throw new Error('La conexión no expone una base de datos');

    const collections = await db.listCollections().toArray();
    console.log(
      '   Colecciones encontradas:',
      collections.length ? collections.map(c => c.name).join(', ') : '(ninguna todavía)'
    );
  } catch (error) {
    console.error('❌ Error de conexión:', error.message);
    console.error('   Revisa: usuario/contraseña, IP whitelist, y que la URI tenga /marketmotos antes de ?');
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Desconectado.');
  }
}

test();