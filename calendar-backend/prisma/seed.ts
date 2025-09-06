import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create 3 test users
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'alice@test.com',
        color: '#FF6B6B'
      }
    }),
    prisma.user.create({
      data: {
        email: 'bob@test.com',
        color: '#4ECDC4'
      }
    }),
    prisma.user.create({
      data: {
        email: 'charlie@test.com',
        color: '#45B7D1'
      }
    })
  ]);

  console.log('Created users:', users);

  // Create some sample events
  const events = await Promise.all([
    prisma.event.create({
      data: {
        title: 'Team Meeting',
        description: 'Weekly team sync',
        startDate: new Date('2024-01-15T10:00:00Z'),
        endDate: new Date('2024-01-15T11:00:00Z'),
        userId: users[0].id
      }
    }),
    prisma.event.create({
      data: {
        title: 'Project Review',
        description: 'Review project progress',
        startDate: new Date('2024-01-16T14:00:00Z'),
        endDate: new Date('2024-01-16T15:30:00Z'),
        userId: users[1].id
      }
    }),
    prisma.event.create({
      data: {
        title: 'Lunch Break',
        startDate: new Date('2024-01-17T12:00:00Z'),
        endDate: new Date('2024-01-17T13:00:00Z'),
        userId: users[2].id
      }
    })
  ]);

  console.log('Created events:', events);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });