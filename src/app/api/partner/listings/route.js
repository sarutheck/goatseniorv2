import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const listings = await prisma.listing.findMany({
      where: { partnerId: session.user.id },
      include: {
        rooms: {
          include: { availabilities: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(listings);
  } catch (err) {
    console.error('Get partner listings error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, description, address, city, state, zipCode, contactPhone, contactEmail, transactionType, mainImageUrl } = body;

    if (!title || !description || !address || !city || !state || !zipCode || !transactionType) {
      return NextResponse.json({ error: 'Missing required listing fields' }, { status: 400 });
    }

    // Create listing
    const listing = await prisma.listing.create({
      data: {
        partnerId: session.user.id,
        title,
        description,
        address,
        city,
        state,
        zipCode,
        latitude: 28.4595, // Default/mock coords
        longitude: 77.0266,
        contactPhone: contactPhone || '',
        contactEmail: contactEmail || '',
        isMapsVerified: false,
        transactionType,
        mainImageUrl: mainImageUrl || 'https://www.goatsenior.com/wp-content/uploads/2024/01/banner2.jpg',
        galleryUrls: JSON.stringify([])
      }
    });

    // Create a default room/unit automatically so the details page has booking data
    await prisma.room.create({
      data: {
        listingId: listing.id,
        name: 'Standard Care Room',
        capacity: 2,
        beds: 1,
        squareFootage: 350,
        basePrice: 1200,
        availabilities: {
          create: [
            {
              availableFrom: new Date(),
              availableTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
              isBlocked: false
            }
          ]
        }
      }
    });

    return NextResponse.json(listing);
  } catch (err) {
    console.error('Create listing error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
