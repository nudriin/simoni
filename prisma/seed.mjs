import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Memulai Seeding Komprehensif Master Data SiMONI-TANI KALTENG...');

  // ================= 1. SEED 14 KABUPATEN / KOTA KALTENG =================
  const regenciesData = [
    {
      code: 'PLK',
      name: 'Kota Palangka Raya',
      type: 'Kota',
      lat: -2.2077,
      lng: 113.9165,
      totalAreaHa: '285.352 Ha',
      districts: ['Pahandut', 'Jekan Raya', 'Sebangau', 'Bukit Batu', 'Rakumpit'],
    },
    {
      code: 'KAPUAS',
      name: 'Kabupaten Kapuas',
      type: 'Kabupaten',
      lat: -2.3333,
      lng: 114.6167,
      totalAreaHa: '1.499.900 Ha',
      districts: ['Dadahup', 'Basarang', 'Bataguh', 'Selat', 'Kapuas Murung', 'Kapuas Timur', 'Mantangai'],
    },
    {
      code: 'PULPIS',
      name: 'Kabupaten Pulang Pisau',
      type: 'Kabupaten',
      lat: -2.7486,
      lng: 114.2562,
      totalAreaHa: '899.700 Ha',
      districts: ['Pandih Batu', 'Kahayan Hilir', 'Kahayan Kuala', 'Maliku', 'Jabiren Raya'],
    },
    {
      code: 'KOTIM',
      name: 'Kabupaten Kotawaringin Timur',
      type: 'Kabupaten',
      lat: -2.5333,
      lng: 112.9500,
      totalAreaHa: '1.679.600 Ha',
      districts: ['Mentawa Baru Ketapang', 'Baamang', 'Parenggean', 'Cempaga', 'Telawang'],
    },
    {
      code: 'KOBAR',
      name: 'Kabupaten Kotawaringin Barat',
      type: 'Kabupaten',
      lat: -2.6833,
      lng: 111.6167,
      totalAreaHa: '1.075.900 Ha',
      districts: ['Arut Selatan', 'Kumai', 'Pangkalan Lada', 'Pangkalan Banteng', 'Kotawaringin Lama'],
    },
    {
      code: 'BARUT',
      name: 'Kabupaten Barito Utara',
      type: 'Kabupaten',
      lat: -0.9833,
      lng: 115.0833,
      totalAreaHa: '830.000 Ha',
      districts: ['Teweh Tengah', 'Teweh Baru', 'Teweh Selatan', 'Montallat', 'Lahei'],
    },
    {
      code: 'BARSEL',
      name: 'Kabupaten Barito Selatan',
      type: 'Kabupaten',
      lat: -1.7167,
      lng: 114.8333,
      totalAreaHa: '883.000 Ha',
      districts: ['Dusun Selatan', 'Dusun Utara', 'Jenamas', 'Karau Kuala', 'Gunung Bintang Awai'],
    },
    {
      code: 'BARTIM',
      name: 'Kabupaten Barito Timur',
      type: 'Kabupaten',
      lat: -1.9833,
      lng: 115.1500,
      totalAreaHa: '383.400 Ha',
      districts: ['Dusun Timur', 'Benua Lima', 'Patangkep Tutui', 'Awang', 'Paju Epat'],
    },
    {
      code: 'MURA',
      name: 'Kabupaten Murung Raya',
      type: 'Kabupaten',
      lat: -0.0167,
      lng: 114.3333,
      totalAreaHa: '2.370.000 Ha',
      districts: ['Murung', 'Tanah Siang', 'Tanah Siang Selatan', 'Laung Tuhup', 'Permata Intan'],
    },
    {
      code: 'KTG',
      name: 'Kabupaten Katingan',
      type: 'Kabupaten',
      lat: -1.9000,
      lng: 113.4167,
      totalAreaHa: '1.750.000 Ha',
      districts: ['Katingan Hilir', 'Tasik Payawan', 'Kamipang', 'Katingan Tengah', 'Sanaman Mantikei'],
    },
    {
      code: 'SERUYAN',
      name: 'Kabupaten Seruyan',
      type: 'Kabupaten',
      lat: -2.5667,
      lng: 112.4500,
      totalAreaHa: '1.640.400 Ha',
      districts: ['Seruyan Hilir', 'Seruyan Hilir Timur', 'Danau Sembuluh', 'Hanau', 'Seruyan Tengah'],
    },
    {
      code: 'SUKAMARA',
      name: 'Kabupaten Sukamara',
      type: 'Kabupaten',
      lat: -2.6167,
      lng: 111.2333,
      totalAreaHa: '382.700 Ha',
      districts: ['Sukamara', 'Jelai', 'Balai Riam', 'Permata Kecubung', 'Pantai Lunci'],
    },
    {
      code: 'LAMANDAU',
      name: 'Kabupaten Lamandau',
      type: 'Kabupaten',
      lat: -1.8333,
      lng: 111.2833,
      totalAreaHa: '641.400 Ha',
      districts: ['Bulik', 'Sematu Jaya', 'Bulik Timur', 'Delang', 'Lamandau'],
    },
    {
      code: 'GMAS',
      name: 'Kabupaten Gunung Mas',
      type: 'Kabupaten',
      lat: -1.1333,
      lng: 113.8667,
      totalAreaHa: '1.080.400 Ha',
      districts: ['Kurun', 'Tewah', 'Sepang', 'Rungan', 'Manuhing'],
    },
  ];

  for (const reg of regenciesData) {
    const regency = await prisma.regency.upsert({
      where: { code: reg.code },
      update: {
        name: reg.name,
        type: reg.type,
        lat: reg.lat,
        lng: reg.lng,
        totalAreaHa: reg.totalAreaHa,
      },
      create: {
        code: reg.code,
        name: reg.name,
        type: reg.type,
        lat: reg.lat,
        lng: reg.lng,
        totalAreaHa: reg.totalAreaHa,
      },
    });

    for (const distName of reg.districts) {
      const distCode = `${reg.code}-${distName.toUpperCase().replace(/\s+/g, '')}`;
      const existingDist = await prisma.district.findFirst({
        where: { regencyId: regency.id, name: distName },
      });

      if (!existingDist) {
        await prisma.district.create({
          data: {
            regencyId: regency.id,
            name: distName,
            code: distCode,
          },
        });
      }
    }
  }
  console.log('✅ 14 Kabupaten & Kota Kalteng + Kecamatan seeded.');

  // ================= 2. SEED MASTER KATEGORI KOMODITAS =================
  const categoriesData = [
    {
      code: 'PANGAN',
      name: 'Tanaman Pangan',
      description: 'Komoditas sumber karbohidrat utama seperti Padi Sawah, Padi Ladang, Jagung, dan Kedelai.',
      icon: 'fa-bowl-rice',
    },
    {
      code: 'HORTIKULTURA',
      name: 'Hortikultura',
      description: 'Sayuran, buah-buahan, aneka cabai, dan bawang merah dengan nilai ekonomi harian tinggi.',
      icon: 'fa-pepper-hot',
    },
    {
      code: 'PERKEBUNAN',
      name: 'Perkebunan Rakyat',
      description: 'Tanaman tahunan perkebunan seperti Kelapa Sawit Rakyat, Karet, Kelapa Dalam, dan Kopi.',
      icon: 'fa-tree',
    },
    {
      code: 'PALAWIJA',
      name: 'Palawija',
      description: 'Tanaman selingan musiman seperti Jagung Hibrida, Kacang Tanah, dan Kacang Hijau.',
      icon: 'fa-wheat-awn',
    },
    {
      code: 'BIOFARMAKA',
      name: 'Biofarmaka & Herbal',
      description: 'Tanaman obat tradisional khas tanah gambut & hutan Kalteng seperti Jahe Merah, Kunyit, Temulawak.',
      icon: 'fa-leaf',
    },
  ];

  const categoryMap = {};
  for (const cat of categoriesData) {
    const createdCat = await prisma.commodityCategory.upsert({
      where: { code: cat.code },
      update: cat,
      create: cat,
    });
    categoryMap[cat.name] = createdCat.id;
  }
  console.log('✅ 5 Master Kategori Komoditas seeded.');

  // ================= 3. SEED MASTER KOMODITAS PERTANIAN =================
  const commodities = [
    {
      code: 'PADI-INPARI',
      name: 'Padi Inpari',
      category: 'Tanaman Pangan',
      categoryId: categoryMap['Tanaman Pangan'],
      minMoistureIdeal: 40.0,
      maxMoistureIdeal: 75.0,
      maxTempIdeal: 33.0,
      idealEcNutrient: 1.8,
      icon: 'fa-wheat-awn',
    },
    {
      code: 'CABAI-RAWIT',
      name: 'Cabai Rawit Merah',
      category: 'Hortikultura',
      categoryId: categoryMap['Hortikultura'],
      minMoistureIdeal: 45.0,
      maxMoistureIdeal: 70.0,
      maxTempIdeal: 32.0,
      idealEcNutrient: 2.2,
      icon: 'fa-pepper-hot',
    },
    {
      code: 'BAWANG-MERAH',
      name: 'Bawang Merah Kalteng',
      category: 'Hortikultura',
      categoryId: categoryMap['Hortikultura'],
      minMoistureIdeal: 50.0,
      maxMoistureIdeal: 70.0,
      maxTempIdeal: 30.0,
      idealEcNutrient: 1.6,
      icon: 'fa-bowl-rice',
    },
    {
      code: 'KELAPA-SAWIT',
      name: 'Kelapa Sawit Rakyat',
      category: 'Perkebunan Rakyat',
      categoryId: categoryMap['Perkebunan Rakyat'],
      minMoistureIdeal: 35.0,
      maxMoistureIdeal: 80.0,
      maxTempIdeal: 35.0,
      idealEcNutrient: 1.5,
      icon: 'fa-tree',
    },
    {
      code: 'JAGUNG-HIBRIDA',
      name: 'Jagung Hibrida Bisi',
      category: 'Palawija',
      categoryId: categoryMap['Palawija'],
      minMoistureIdeal: 38.0,
      maxMoistureIdeal: 65.0,
      maxTempIdeal: 34.0,
      idealEcNutrient: 2.0,
      icon: 'fa-seedling',
    },
    {
      code: 'KEDELAI-ANJAS',
      name: 'Kedelai Anjasmoro',
      category: 'Tanaman Pangan',
      categoryId: categoryMap['Tanaman Pangan'],
      minMoistureIdeal: 40.0,
      maxMoistureIdeal: 65.0,
      maxTempIdeal: 32.0,
      idealEcNutrient: 1.7,
      icon: 'fa-leaf',
    },
  ];

  for (const com of commodities) {
    await prisma.commodity.upsert({
      where: { code: com.code },
      update: com,
      create: com,
    });
  }
  console.log('✅ 6 Komoditas Pertanian seeded & linked to Kategori.');

  // ================= 4. SEED MASTER KELOMPOK TANI =================
  const kapuasReg = await prisma.regency.findUnique({ where: { code: 'KAPUAS' } });
  const pulpisReg = await prisma.regency.findUnique({ where: { code: 'PULPIS' } });

  const farmerGroups = [
    {
      name: 'Kelompok Tani Harapan Maju',
      leaderName: 'Suparman (Ketua Poktan)',
      phone: '+6281255667788',
      kabupaten: 'Kapuas',
      kecamatan: 'Dadahup',
      totalMembers: 24,
      regencyId: kapuasReg?.id,
    },
    {
      name: 'Poktan Sumber Makmur',
      leaderName: 'Wahyudi (Ketua Poktan)',
      phone: '+6285299887766',
      kabupaten: 'Pulang Pisau',
      kecamatan: 'Pandih Batu',
      totalMembers: 18,
      regencyId: pulpisReg?.id,
    },
    {
      name: 'Poktan Berkah Tani Mandiri',
      leaderName: 'H. Ruslan',
      phone: '+6281344556677',
      kabupaten: 'Kapuas',
      kecamatan: 'Basarang',
      totalMembers: 20,
      regencyId: kapuasReg?.id,
    },
  ];

  for (const fg of farmerGroups) {
    const existing = await prisma.farmerGroup.findFirst({ where: { name: fg.name } });
    if (!existing) {
      await prisma.farmerGroup.create({ data: fg });
    }
  }
  console.log('✅ Master Kelompok Tani seeded.');

  // ================= 5. SEED STRATEGIC PROGRAMS =================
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
      code: 'PRG-2026-SAWIL',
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

  // ================= 6. SEED MASTER CHECKLIST LAPANGAN =================
  const checklistItems = [
    {
      code: 'CHK-IRIGASI',
      name: 'Pemeriksaan Pompa & Jaringan Pipa Irigasi',
      category: 'Irigasi & Air',
      description: 'Cek debit aliran air, valve selenoid, dan kondisi fisik pompa irigasi tetes/sprinkler.',
      icon: 'fa-faucet-drip',
      isRequired: true,
      isActive: true,
    },
    {
      code: 'CHK-SENSOR',
      name: 'Pembersihan Probe Sensor Tanah & Air',
      category: 'Hardware & Sensor',
      description: 'Bersihkan kerak lumpur dan residu garam pada pin elektroda tanah / probe EC.',
      icon: 'fa-broom',
      isRequired: true,
      isActive: true,
    },
    {
      code: 'CHK-PUPUK',
      name: 'Penambahan Nutrisi & Pemupukan Susulan',
      category: 'Agronomi & Nutrisi',
      description: 'Aplikasi pupuk NPK / pembenah tanah sesuai rekomendasi nilai EC telemetri.',
      icon: 'fa-flask',
      isRequired: false,
      isActive: true,
    },
    {
      code: 'CHK-BATERAI',
      name: 'Cek Baterai 2S, Panel Surya & Konektor',
      category: 'Hardware & Sensor',
      description: 'Ukur tegangan baterai (normal 7.2V - 8.4V), lap permukaan solar panel dari debu.',
      icon: 'fa-solar-panel',
      isRequired: false,
      isActive: true,
    },
    {
      code: 'CHK-HAMA',
      name: 'Pengamatan Gejala Hama & Penyakit (OPT)',
      category: 'Proteksi Tanaman',
      description: 'Pemeriksaan fisik daun, batang, dan malai terhadap bercak blast, wereng, atau ulat.',
      icon: 'fa-bug',
      isRequired: false,
      isActive: true,
    },
    {
      code: 'CHK-DRAINASE',
      name: 'Normalisasi Tata Air & Saluran Gambut',
      category: 'Irigasi & Air',
      description: 'Pengecekan pintu air sekat kanal (canal blocking) untuk menjaga tinggi muka air tanah.',
      icon: 'fa-water',
      isRequired: false,
      isActive: true,
    },
  ];

  for (const item of checklistItems) {
    await prisma.fieldChecklistItem.upsert({
      where: { code: item.code },
      update: item,
      create: item,
    });
  }
  console.log('✅ 6 Master Checklist Kunjungan Lapangan seeded.');

  // ================= 7. SEED PENGATURAN SISTEM & MQTT =================
  const defaultSettings = [
    { key: 'mqtt_broker_url', value: 'mqtt://broker.emqx.io:1883', group: 'mqtt', label: 'MQTT Broker URL' },
    { key: 'mqtt_host', value: 'broker.emqx.io', group: 'mqtt', label: 'MQTT Broker Host' },
    { key: 'mqtt_port', value: '1883', group: 'mqtt', label: 'MQTT Port' },
    { key: 'mqtt_protocol', value: 'mqtt', group: 'mqtt', label: 'MQTT Protocol' },
    { key: 'mqtt_client_prefix', value: 'simoni_server_', group: 'mqtt', label: 'Client ID Prefix' },
    { key: 'mqtt_root_topic', value: 'simoni/', group: 'mqtt', label: 'Root Topic Prefix' },
    { key: 'mqtt_username', value: '', group: 'mqtt', label: 'Username MQTT (Opsional)' },
    { key: 'mqtt_password', value: '', group: 'mqtt', label: 'Password MQTT (Opsional)' },
    { key: 'server_lan_ip', value: '192.168.1.20', group: 'server', label: 'Server IP Gateway OTA' },
    { key: 'server_port', value: '3000', group: 'server', label: 'HTTP Server Port' },
    { key: 'offline_timeout_minutes', value: '15', group: 'alert', label: 'Batas Waktu Status Offline (Menit)' },
    { key: 'critical_battery_threshold', value: '20', group: 'alert', label: 'Ambang Baterai Kritis (%)' },
    { key: 'whatsapp_gateway_url', value: 'https://api.wazap.id/v1/send', group: 'notification', label: 'WhatsApp API Gateway URL' },
    { key: 'whatsapp_api_key', value: '', group: 'notification', label: 'WhatsApp API Token/Key' },
  ];

  for (const s of defaultSettings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: s,
      create: s,
    });
  }
  console.log('✅ System & MQTT Settings seeded.');

  // ================= 8. SEED USERS =================
  const users = [
    {
      username: 'admin_dinas',
      name: 'Ir. H. Syamsudin, M.Si (Admin Dinas)',
      email: 'admin@distanak.kalteng.go.id',
      role: 'admin_dinas',
      kabupaten: 'Provinsi Kalimantan Tengah',
      phone: '+6281234567890',
    },
    {
      username: 'ppl_kapuas',
      name: 'Budi Santoso, S.TP (PPL Kapuas)',
      email: 'budi.ppl@kalteng.go.id',
      role: 'petugas',
      kabupaten: 'Kapuas',
      phone: '+6285298765432',
      regencyId: kapuasReg?.id,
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

  // ================= 9. SEED MASTER DEVICE DV-001 =================
  const feProgram = await prisma.strategicProgram.findUnique({ where: { code: 'PRG-2026-FE' } });
  const padiCom = await prisma.commodity.findUnique({ where: { code: 'PADI-INPARI' } });
  const dadahupDist = await prisma.district.findFirst({ where: { name: 'Dadahup' } });
  const poktan1 = await prisma.farmerGroup.findFirst({ where: { name: 'Kelompok Tani Harapan Maju' } });

  const initialDevice = {
    deviceCode: 'DV-001',
    farmName: 'Lahan Padi Food Estate Blok A',
    owner: 'Kelompok Tani Harapan Maju',
    kabupaten: 'Kapuas',
    kecamatan: 'Dadahup',
    crop: 'Padi Inpari',
    lat: -2.3333,
    lng: 114.6167,
    status: 'offline',
    firmwareVersion: '1.0.1',
    programId: feProgram?.id,
    regencyId: kapuasReg?.id,
    districtId: dadahupDist?.id,
    commodityId: padiCom?.id,
    farmerGroupId: poktan1?.id,
    lastSeen: new Date(),
  };

  await prisma.device.upsert({
    where: { deviceCode: initialDevice.deviceCode },
    update: initialDevice,
    create: initialDevice,
  });
  console.log('✅ Device DV-001 seeded & linked to Master Data.');

  console.log('🎉 Seeding Database MySQL Berhasil 100%!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
