import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Memulai Seeding Database SiMONI-TANI KALTENG...');

  // 1. Seed Strategic Programs
  const programs = [
    {
      code: 'PRG-2026-FE',
      name: 'Program Food Estate Kapuas & Pulang Pisau 2026',
      description: 'Pemasangan unit stasiun sensor IoT tanah & cuaca terpadu di kawasan Food Estate.',
      targetHa: '1.000 Ha',
      budgetAllocated: 'Rp 1.450.000.000',
      progressPct: 75,
    },
    {
      code: 'PRG-2026-HORTI',
      name: 'Bantuan Modernisasi Hortikultura Kalteng',
      description: 'Penyediaan sensor mikroklimat tanah & fertigasi presisi sentra cabai dan bawang merah.',
      targetHa: '250 Ha',
      budgetAllocated: 'Rp 680.000.000',
      progressPct: 60,
    },
    {
      code: 'PRG-2026-SAWIT',
      name: 'IoT Perkebunan Rakyat Kotim & Kobar',
      description: 'Stasiun monitoring kelengasan tanah gambut dan deteksi dini defisit air sawit swadaya.',
      targetHa: '200 Ha',
      budgetAllocated: 'Rp 520.000.000',
      progressPct: 45,
    },
  ];

  for (const prog of programs) {
    await prisma.strategicProgram.upsert({
      where: { code: prog.code },
      update: prog,
      create: prog,
    });
  }
  console.log('✅ Strategic Programs seeded.');

  const feProgram = await prisma.strategicProgram.findUnique({
    where: { code: 'PRG-2026-FE' },
  });

  // 2. Seed Users
  const users = [
    {
      username: 'admin_dinas',
      name: 'Ir. H. Syamsudin, M.Si (Admin Dinas)',
      email: 'admin@distanak.kalteng.go.id',
      role: 'admin_dinas' as const,
      kabupaten: 'Provinsi Kalimantan Tengah',
      phone: '+6281234567890',
    },
    {
      username: 'ppl_kapuas',
      name: 'Budi Santoso, S.TP (PPL Kapuas)',
      email: 'budi.ppl@kalteng.go.id',
      role: 'petugas' as const,
      kabupaten: 'Kapuas',
      phone: '+6285298765432',
    },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { username: u.username },
      update: u,
      create: u,
    });
  }
  console.log('✅ Users seeded.');

  // 3. Seed Master Device DV-001
  const initialDevice = {
    deviceCode: 'DV-001',
    farmName: 'Lahan Padi Food Estate Blok A',
    owner: 'Kelompok Tani Harapan Maju',
    kabupaten: 'Kapuas',
    kecamatan: 'Dadahup',
    crop: 'Padi Inpari',
    lat: -2.3333,
    lng: 114.6167,
    status: 'offline' as const,
    firmwareVersion: '1.0.1',
    programId: feProgram?.id,
    lastSeen: new Date(),
  };

  await prisma.device.upsert({
    where: { deviceCode: initialDevice.deviceCode },
    update: {
      farmName: initialDevice.farmName,
      owner: initialDevice.owner,
      kabupaten: initialDevice.kabupaten,
      kecamatan: initialDevice.kecamatan,
      crop: initialDevice.crop,
      programId: initialDevice.programId,
    },
    create: initialDevice,
  });
  console.log('✅ Device DV-001 seeded.');

  console.log('🎉 Seeding Selesai!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
