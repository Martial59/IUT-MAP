const { Client } = require('pg');

async function test() {
  const client = new Client({
    host: 'localhost',
    port: 5433,
    user: 'postgres',
    password: '246810',
    database: 'iutmap'
  });

  try {
    await client.connect();
    console.log('✅ Connexion PostgreSQL réussie');
    
    // Tester PostGIS
    const res = await client.query('SELECT postgis_version()');
    console.log('✅ PostGIS version:', res.rows[0].postgis_version);
    
    await client.end();
  } catch (err) {
    console.error('❌ Erreur:', err.message);
    console.error('Détails:', err);
  }
}

test();