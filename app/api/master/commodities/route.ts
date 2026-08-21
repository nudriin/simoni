import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const commodities = await prisma.commodity.findMany({
      include: {
        categoryRel: true,
        devices: {
          select: { id: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    const formatted = commodities.map((c) => ({
      id: c.id,
      code: c.code,
      name: c.name,
      category: c.categoryRel?.name || c.category,
      category_id: c.categoryId,
      min_moisture_ideal: c.minMoistureIdeal,
      max_moisture_ideal: c.maxMoistureIdeal,
      max_temp_ideal: c.maxTempIdeal,
      ideal_ec_nutrient: c.idealEcNutrient,
      icon: c.icon,
      device_count: c.devices.length,
    }));

    return NextResponse.json({
      success: true,
      commodities: formatted,
    });
  } catch (error: any) {
    console.error('[API Master Commodities GET Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal mengambil data komoditas' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      code,
      name,
      category = 'Tanaman Pangan',
      category_id,
      min_moisture_ideal,
      max_moisture_ideal,
      max_temp_ideal,
      ideal_ec_nutrient,
      icon = 'fa-seedling',
    } = body;

    if (!code || !name) {
      return NextResponse.json(
        { success: false, message: 'Kode dan Nama komoditas wajib diisi' },
        { status: 400 }
      );
    }

    let catId = category_id ? Number(category_id) : null;
    let catName = category;

    if (!catId && category) {
      const existingCat = await prisma.commodityCategory.findFirst({
        where: { name: { contains: category } },
      });
      if (existingCat) {
        catId = existingCat.id;
        catName = existingCat.name;
      }
    } else if (catId) {
      const existingCat = await prisma.commodityCategory.findUnique({
        where: { id: catId },
      });
      if (existingCat) {
        catName = existingCat.name;
      }
    }

    const commodity = await prisma.commodity.create({
      data: {
        code: code.toUpperCase().trim(),
        name: name.trim(),
        category: catName,
        categoryId: catId,
        minMoistureIdeal: min_moisture_ideal ? parseFloat(min_moisture_ideal) : 40.0,
        maxMoistureIdeal: max_moisture_ideal ? parseFloat(max_moisture_ideal) : 70.0,
        maxTempIdeal: max_temp_ideal ? parseFloat(max_temp_ideal) : 33.0,
        idealEcNutrient: ideal_ec_nutrient ? parseFloat(ideal_ec_nutrient) : 1.8,
        icon,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Komoditas ${commodity.name} berhasil ditambahkan`,
      commodity,
    });
  } catch (error: any) {
    console.error('[API Master Commodities POST Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menambahkan komoditas' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      id,
      code,
      name,
      category,
      category_id,
      min_moisture_ideal,
      max_moisture_ideal,
      max_temp_ideal,
      ideal_ec_nutrient,
      icon,
    } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID komoditas wajib diisi' },
        { status: 400 }
      );
    }

    let catId = category_id !== undefined ? (category_id ? Number(category_id) : null) : undefined;
    let catName = category;

    if (catId === undefined && category) {
      const existingCat = await prisma.commodityCategory.findFirst({
        where: { name: { contains: category } },
      });
      if (existingCat) {
        catId = existingCat.id;
        catName = existingCat.name;
      }
    } else if (catId) {
      const existingCat = await prisma.commodityCategory.findUnique({
        where: { id: catId },
      });
      if (existingCat) {
        catName = existingCat.name;
      }
    }

    const updated = await prisma.commodity.update({
      where: { id: Number(id) },
      data: {
        ...(code && { code: code.toUpperCase().trim() }),
        ...(name && { name: name.trim() }),
        ...(catName && { category: catName }),
        ...(catId !== undefined && { categoryId: catId }),
        ...(min_moisture_ideal !== undefined && { minMoistureIdeal: parseFloat(min_moisture_ideal) }),
        ...(max_moisture_ideal !== undefined && { maxMoistureIdeal: parseFloat(max_moisture_ideal) }),
        ...(max_temp_ideal !== undefined && { maxTempIdeal: parseFloat(max_temp_ideal) }),
        ...(ideal_ec_nutrient !== undefined && { idealEcNutrient: parseFloat(ideal_ec_nutrient) }),
        ...(icon && { icon }),
      },
    });

    return NextResponse.json({
      success: true,
      message: `Data komoditas ${updated.name} berhasil diperbarui`,
      commodity: updated,
    });
  } catch (error: any) {
    console.error('[API Master Commodities PATCH Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal memperbarui komoditas' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID komoditas wajib disertakan' },
        { status: 400 }
      );
    }

    await prisma.commodity.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({
      success: true,
      message: 'Komoditas berhasil dihapus dari database',
    });
  } catch (error: any) {
    console.error('[API Master Commodities DELETE Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menghapus komoditas' },
      { status: 500 }
    );
  }
}
