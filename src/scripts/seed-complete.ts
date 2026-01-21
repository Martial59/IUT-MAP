// src/scripts/seed-complete-fixed.ts
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../entities_temp/user.entity';
import { Building } from '../entities_temp/building.entity';
import { Floor } from '../entities_temp/floor.entity';
import { Room, RoomType } from '../entities_temp/room.entity';
import { Department } from '../entities_temp/department.entity';
import { Service, ServiceType } from '../entities_temp/service.entity';

// Configuration TypeORM
const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5433,
  username: 'postgres',
  password: '246810',
  database: 'iutmap',
  entities: ['src/entities_temp/*.entity.ts'],
  synchronize: true,
  logging: true,
});

async function seedDatabase() {
  console.log('🌱 Démarrage du seed de la base de données...');
  
  try {
    // 1. Initialisation
    console.log('📋 Synchronisation du schéma...');
    await AppDataSource.initialize();
    console.log('✅ Tables créées/synchronisées');

    // Repositories
    const userRepo = AppDataSource.getRepository(User);
    const buildingRepo = AppDataSource.getRepository(Building);
    const floorRepo = AppDataSource.getRepository(Floor);
    const roomRepo = AppDataSource.getRepository(Room);
    const departmentRepo = AppDataSource.getRepository(Department);
    const serviceRepo = AppDataSource.getRepository(Service);

    // 2. Vérifier si les données existent déjà
    console.log('🔍 Vérification des données existantes...');
    const existingUsers = await userRepo.count();
    
    if (existingUsers > 0) {
      console.log('⚠️  Des données existent déjà. Nettoyage...');
      
      // Méthode alternative si clear() ne fonctionne pas
      await AppDataSource.query('TRUNCATE TABLE "service" CASCADE');
      await AppDataSource.query('TRUNCATE TABLE "department" CASCADE');
      await AppDataSource.query('TRUNCATE TABLE "room" CASCADE');
      await AppDataSource.query('TRUNCATE TABLE "floor" CASCADE');
      await AppDataSource.query('TRUNCATE TABLE "building" CASCADE');
      await AppDataSource.query('TRUNCATE TABLE "user" CASCADE');
      
      console.log('✅ Anciennes données supprimées');
    }

    // 3. Admin
    console.log('👨‍💼 Création admin...');
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = userRepo.create({
      email: 'admin@iut-map.cm',
      passwordHash: adminPassword,
      firstName: 'Super',
      lastName: 'Admin',
      role: UserRole.ADMIN,
      isVerified: true,
      phoneNumber: '+237 6 12 34 56 78',
      isActive: true,
    });
    const savedAdmin = await userRepo.save(admin);
    console.log('✅ Admin créé');

    // 4. Bâtiments
    console.log('🏢 Création bâtiments...');
    
    const buildingA = await buildingRepo.save(buildingRepo.create({
      code: 'A',
      name: 'Bâtiment A',
      description: 'Bâtiment principal - Administration',
      location: { type: 'Point', coordinates: [5.355338, 10.426132] }, // Longitude, Latitude
      floorCount: 2,
      isActive: true,
    }));

    const buildingB = await buildingRepo.save(buildingRepo.create({
      code: 'B',
      name: 'Bâtiment B',
      description: 'Bâtiment des sciences',
      location: { type: 'Point', coordinates: [5.355099, 10.425834] },
      floorCount: 1,
      isActive: true,
    }));

    const buildingC = await buildingRepo.save(buildingRepo.create({
      code: 'C',
      name: 'Bâtiment C',
      description: 'Bâtiment informatique',
      location: { type: 'Point', coordinates: [5.355131, 10.425690] },
      floorCount: 1,
      isActive: true,
    }));

    const buildingS = await buildingRepo.save(buildingRepo.create({
      code: 'S',
      name: 'Stades',
      description: 'Complexe sportif',
      location: { type: 'Point', coordinates: [5.355280, 10.428357] }, // Centre des stades
      floorCount: 0,
      isActive: true,
    }));

    const buildingH = await buildingRepo.save(buildingRepo.create({
      code: 'H',
      name: 'Infirmerie',
      description: 'Infirmerie universitaire',
      location: { type: 'Point', coordinates: [5.375280, 10.458357] }, // Proche stade foot
      floorCount: 0,
      isActive: true,
    }));
    console.log('✅ 5 bâtiments créés');

    // 5. Étages
    console.log('📐 Création étages...');
    
    const floors = [
      { buildingId: buildingA.id, number: 0, desc: 'Rez-de-chaussée' },
      { buildingId: buildingA.id, number: 1, desc: '1er étage' },
      { buildingId: buildingB.id, number: 0, desc: 'Rez-de-chaussée' },
      { buildingId: buildingB.id, number: 1, desc: '1er étage' },
      { buildingId: buildingC.id, number: 0, desc: 'Rez-de-chaussée' },
      { buildingId: buildingC.id, number: 1, desc: '1er étage' },
      { buildingId: buildingS.id, number: 0, desc: 'Terrain de sport' },
      { buildingId: buildingH.id, number: 0, desc: 'Rez-de-chaussée' },
    ];

    const savedFloors: Floor[] = [];
    for (const floorData of floors) {
      const floor = await floorRepo.save(floorRepo.create({
        buildingId: floorData.buildingId,
        floorNumber: floorData.number,
        description: floorData.desc,
        floorMapUrl: `/maps/${floorData.buildingId}-floor-${floorData.number}.png`,
      }));
      savedFloors.push(floor);
    }
    console.log(` ${savedFloors.length} étages créés`);

    // 6. Salles avec coordonnées EXACTES
    console.log('🚪 Création salles avec coordonnées exactes...');
    
    const roomsData = [
      // Bâtiment A - Rez-de-chaussée
      { 
        floorIndex: 0, // Rez bâtiment A
        code: 'A001', 
        name: 'Hall Principal', 
        type: RoomType.EXIT, 
        capacity: 100,
        coordinates: [5.335688,10.426328] // Longitude, Latitude
      },
      { 
        floorIndex: 0, 
        code: 'A002', 
        name: 'Scolarité', 
        type: RoomType.OFFICE, 
        capacity: 5,
        coordinates: [5.355388,10.426328] // Même bâtiment
      },
      { 
        floorIndex: 0, 
        code: 'A004', 
        name: 'Chef de Département ER', 
        type: RoomType.OFFICE, 
        capacity: 5,
        coordinates: [5.355688,10.426328] // Même bâtiment
      },
      
      // Bâtiment A - 1er étage
      { 
        floorIndex: 1, // 1er étage bâtiment A
        code: 'A103', 
        name: 'Salle GTR', 
        type: RoomType.CLASSROOM, 
        capacity: 100,
        coordinates: [5.355494, 10.426331] // Longitude, Latitude
      },
      { 
        floorIndex: 1, 
        code: 'A104', 
        name: 'Chef de Département GI', 
        type: RoomType.OFFICE, 
        capacity: 5,
        coordinates: [10.426331, 5.355494] // Même bâtiment
      },
      { 
        floorIndex: 1, 
        code: 'A102', 
        name: 'Cellule Informatique', 
        type: RoomType.OFFICE, 
        capacity: 5,
        coordinates: [5.355698, 10.426463] // Longitude, Latitude
      },
      
      // Bâtiment C - Rez-de-chaussée
      { 
        floorIndex: 4, // Rez bâtiment C (index 4 dans savedFloors)
        code: 'C021', 
        name: 'Bibliothèque', 
        type: RoomType.LIBRARY, 
        capacity: 50,
        coordinates: [5.355002, 10.425569] // Longitude, Latitude
      },
      
      // Bâtiment C - 1er étage
      { 
        floorIndex: 5, // 1er étage bâtiment C
        code: 'C001', 
        name: 'Amphi A', 
        type: RoomType.AMPHITHEATER, 
        capacity: 350,
        coordinates: [5.354768, 10.425696] // Longitude, Latitude
      },
      { 
        floorIndex: 5, 
        code: 'C002', 
        name: 'Amphi B', 
        type: RoomType.AMPHITHEATER, 
        capacity: 350,
        coordinates: [5.355076, 10.425669] // Longitude, Latitude
      },
      
      // Stades (Bâtiment S)
      { 
        floorIndex: 6, // Terrain sport
        code: 'S001', 
        name: 'Stade Non Gazonné', 
        type: RoomType.STADIUM, 
        capacity: 44,
        coordinates: [5.355280, 10.428357] // Longitude, Latitude
      },
      { 
        floorIndex: 6, 
        code: 'S002', 
        name: 'Stade Basketball', 
        type: RoomType.STADIUM, 
        capacity: 44,
        coordinates: [5.355109, 10.426791] // Longitude, Latitude
      },
      { 
        floorIndex: 6, 
        code: 'S003', 
        name: 'Stade Handball', 
        type: RoomType.STADIUM, 
        capacity: 44,
        coordinates: [5.354851, 10.426407] // Longitude, Latitude
      },
      { 
        floorIndex: 6, 
        code: 'S004', 
        name: 'Stade Football', 
        type: RoomType.STADIUM, 
        capacity: 44,
        coordinates: [5.354720, 10.426445] // Longitude, Latitude
      },
      
      // Infirmerie (Bâtiment H)
      { 
        floorIndex: 7, // Rez infirmerie
        code: 'H001', 
        name: 'Infirmerie', 
        type: RoomType.HOSPITAL, 
        capacity: 20,
        coordinates: [5.335280, 10.428357] // Longitude, Latitude
      },
    ];

    const savedRooms: Room[] = [];
    for (const roomData of roomsData) {
      const floor = savedFloors[roomData.floorIndex];
      
      const room = await roomRepo.save(roomRepo.create({
        floorId: floor.id,
        code: roomData.code,
        name: roomData.name,
        type: roomData.type,
        capacity: roomData.capacity,
        coordinates: { 
          type: 'Point', 
          coordinates: [roomData.coordinates[0], roomData.coordinates[1]] // [longitude, latitude]
        },
        description: `${roomData.name} (${roomData.code})`,
        isActive: true,
      }));
      savedRooms.push(room);
      
      console.log(`   📍 ${roomData.code}: ${roomData.name} - Coord: [${roomData.coordinates[1]}, ${roomData.coordinates[0]}]`);
    }
    console.log(`✅ ${savedRooms.length} salles créées avec coordonnées exactes`);

    // 7. Départements
    console.log('🎓 Création départements...');
    
    const bureauChefDepartement_ER = savedRooms.find(r => r.code === 'A004');
    const bureauChefDepartement_GI = savedRooms.find(r => r.code === 'A104');
    
    // Département 1
    const dept1 = await departmentRepo.save(departmentRepo.create({
      name: 'Département Énergies Renouvelables',
      code: 'ER',
      description: 'Département Énergies Renouvelables',
      headOfDepartmentId: savedAdmin.id,
      officeRoomId: bureauChefDepartement_ER?.id,
      contactEmail: 'ER@iut-bandjoun.cm',
      contactPhone: '+237 233 45 67 89',
      isActive: true,
    }));

    // Département 2
    const dept2 = await departmentRepo.save(departmentRepo.create({
      name: 'Département Génie Informatique',
      code: 'GI',
      description: 'Département Génie Informatique',
      headOfDepartmentId: null,
      officeRoomId: bureauChefDepartement_GI?.id,
      contactEmail: 'genieinformatique@iut-bandjoun.cm',
      contactPhone: '+237 233 45 67 90',
      isActive: true,
    }));
    
    console.log('2 départements créés');

    // 8. Services
    console.log('Création services...');
    
    const bibliotheque = savedRooms.find(r => r.code === 'C021');
    const scolarite = savedRooms.find(r => r.code === 'A002');
    const infirmerie = savedRooms.find(r => r.code === 'H001');
    
    // Service 1 - Bibliothèque
    const service1 = await serviceRepo.save(serviceRepo.create({
      name: 'Bibliothèque Universitaire',
      type: ServiceType.ACADEMIC,
      description: 'Bibliothèque centrale avec ouvrages et espace de travail',
      roomId: bibliotheque?.id ?? null,
      openingHours: 'Lundi-Vendredi: 8h-19h, Samedi: 9h-16h',
      contactPerson: 'M. Kamga',
      contactPhone: '+237 233 45 67 91',
      isActive: true,
    }));
    
    // Service 2 - Scolarité
    const service2 = await serviceRepo.save(serviceRepo.create({
      name: 'Service de Scolarité',
      type: ServiceType.ADMINISTRATIVE,
      description: 'Inscriptions, réinscriptions et gestion académique',
      roomId: scolarite?.id ?? null,
      openingHours: 'Lundi-Vendredi: 8h-16h',
      contactPerson: 'Mme Nkeng',
      contactPhone: '+237 233 45 67 92',
      isActive: true,
    }));
    
    // Service 3 - Infirmerie
    const service3 = await serviceRepo.save(serviceRepo.create({
      name: 'Infirmerie Universitaire',
      type: ServiceType.HOSPITAL,
      description: 'Soins médicaux de base et urgences',
      roomId: infirmerie?.id ?? null,
      openingHours: 'Lundi-Vendredi: 7h-19h, Urgences 24/7',
      contactPerson: 'Mme Tchoumi',
      contactPhone: '+237 233 45 67 93',
      isActive: true,
    }));
    
    console.log('3 services créés');

    // 9. Tests des distances
    console.log('\n🔍 TESTS DES DISTANCES:');
    console.log('='.repeat(50));

    try {
      // Test: Distance entre Scolarité et Bibliothèque
      const distanceTest = await roomRepo.query(`
        SELECT 
          r1.name as salle1,
          r2.name as salle2,
          ST_Distance(
            r1.coordinates::geography,
            r2.coordinates::geography
          ) as distance_metres
        FROM room r1, room r2
        WHERE r1.code = 'A002' AND r2.code = 'C021'
      `);
      
      if (distanceTest.length > 0) {
        const dist = Math.round(distanceTest[0].distance_metres);
        console.log(`📏 ${distanceTest[0].salle1} → ${distanceTest[0].salle2}: ${dist}m`);
      }

      // Salles proches de la Scolarité (rayon 200m)
      const nearby = await roomRepo
        .createQueryBuilder('room')
        .select(['room.name', 'room.code', 'room.type'])
        .addSelect(
          'ST_Distance(room.coordinates::geography, (SELECT coordinates FROM room WHERE code = :code)::geography)',
          'distance'
        )
        .where('room.code != :code')
        .andWhere('ST_DWithin(room.coordinates::geography, (SELECT coordinates FROM room WHERE code = :code)::geography, 200)')
        .setParameters({ code: 'A002' })
        .orderBy('distance', 'ASC')
        .limit(5)
        .getRawMany();
      
      console.log('\nSalles proches de la Scolarité (200m):');
      if (nearby.length > 0) {
        nearby.forEach((r, i) => {
          console.log(`   ${i + 1}. ${r.room_name} (${r.room_code}): ${Math.round(r.distance)}m`);
        });
      } else {
        console.log('   Aucune salle trouvée dans un rayon de 200m');
      }
    } catch (gisError) {
      console.log('Test PostGIS ignoré');
    }

    // 10. Fermeture
    await AppDataSource.destroy();
    
    console.log('\n' + '='.repeat(50));
    console.log('SEED RÉUSSI !');
    console.log('='.repeat(50));
    console.log('\nRÉSUMÉ:');
    console.log('    1 Admin: admin@iut-map.cm / admin123');
    console.log('  5 Bâtiments (A, B, C, S, H)');
    console.log('    8 Étages');
    console.log('    14 Salles avec coordonnées exactes');
    console.log('    2 Départements (ER, GI)');
    console.log('    3 Services');
    console.log('\n Base prête pour le développement !');

  } catch (error: any) {
    console.error('\n ERREUR CRITIQUE:', error.message);
    console.error('\nDétails:', error.stack);
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    process.exit(1);
  }
}

// Exécution
seedDatabase();