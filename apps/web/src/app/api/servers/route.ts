import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { nanoid } from '@/lib/nanoid';

export async function GET() {
  try {
    const { prisma } = await import('@/lib/db');
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const servers = await prisma.server.findMany({
      where: {
        members: {
          some: { userId: user.id },
        },
      },
      select: {
        id: true,
        name: true,
        iconUrl: true,
        inviteCode: true,
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(servers);
  } catch (error) {
    console.error('Get servers error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { prisma } = await import('@/lib/db');
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name } = await request.json();

    if (!name) {
      return NextResponse.json({ error: 'Server name required' }, { status: 400 });
    }

    const inviteCode = nanoid(10);

    const server = await prisma.server.create({
      data: {
        name,
        inviteCode,
        ownerId: user.id,
        members: {
          create: {
            userId: user.id,
            role: 'OWNER',
          },
        },
        channels: {
          create: [
            { name: 'general', type: 'TEXT', position: 0 },
          ],
        },
      },
      select: {
        id: true,
        name: true,
        iconUrl: true,
        inviteCode: true,
      },
    });

    return NextResponse.json(server);
  } catch (error) {
    console.error('Create server error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
