import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { prisma } = await import('@/lib/db');
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { inviteCode } = await request.json();

    if (!inviteCode) {
      return NextResponse.json({ error: 'Invite code required' }, { status: 400 });
    }

    const server = await prisma.server.findUnique({
      where: { inviteCode },
    });

    if (!server) {
      return NextResponse.json({ error: 'Invalid invite code' }, { status: 404 });
    }

    const existingMember = await prisma.member.findUnique({
      where: {
        serverId_userId: {
          serverId: server.id,
          userId: user.id,
        },
      },
    });

    if (existingMember) {
      return NextResponse.json({ error: 'Already a member' }, { status: 400 });
    }

    await prisma.member.create({
      data: {
        serverId: server.id,
        userId: user.id,
        role: 'MEMBER',
      },
    });

    return NextResponse.json({
      id: server.id,
      name: server.name,
      inviteCode: server.inviteCode,
    });
  } catch (error) {
    console.error('Join server error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
