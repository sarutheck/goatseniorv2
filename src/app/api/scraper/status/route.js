import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const runId = searchParams.get('id');

    if (!runId) {
      // List historical scraper runs
      const runs = await prisma.scraperRun.findMany({
        orderBy: { startedAt: 'desc' },
        take: 15,
        include: {
          partner: {
            select: { email: true }
          }
        }
      });
      return NextResponse.json(runs);
    }

    const run = await prisma.scraperRun.findUnique({
      where: { id: runId }
    });

    if (!run) {
      return NextResponse.json({ error: 'Scraper run log not found' }, { status: 404 });
    }

    return NextResponse.json(run);
  } catch (err) {
    console.error('Get scraper status API error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
