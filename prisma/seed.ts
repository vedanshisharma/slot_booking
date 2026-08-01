import { PrismaClient, Role, DayOfWeek } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const owner = await prisma.user.findFirst({
    where: { role: Role.OWNER },
  });

  let ownerUser = owner;

  if (!ownerUser) {
    ownerUser = await prisma.user.create({
      data: {
        email: 'owner@example.com',
        password: 'hashed-password-for-seed',
        name: 'Seed Owner',
        role: Role.OWNER,
      },
    });
  }

  let business = await prisma.businessProfile.findFirst({
    where: { ownerId: ownerUser.id },
  });

  if (!business) {
    business = await prisma.businessProfile.create({
      data: {
        ownerId: ownerUser.id,
        businessName: 'Seed Studio',
        phone: '+91-9999999999',
        address: 'Seed Address',
      },
    });
  }

  let service = await prisma.service.findFirst({
    where: {
      businessId: business.id,
      name: 'Haircut',
    },
  });

  if (!service) {
    service = await prisma.service.create({
      data: {
        businessId: business.id,
        name: 'Haircut',
        duration: 60,
        price: 500,
        isActive: true,
      },
    });
  }

  const availabilityDays: Array<{ day: DayOfWeek; startTime: string; endTime: string }> = [
    { day: DayOfWeek.MONDAY, startTime: '09:00', endTime: '17:00' },
    { day: DayOfWeek.WEDNESDAY, startTime: '10:00', endTime: '15:00' },
  ];

  for (const availability of availabilityDays) {
    const existingAvailability = await prisma.availability.findFirst({
      where: {
        businessId: business.id,
        day: availability.day,
      },
    });

    if (!existingAvailability) {
      await prisma.availability.create({
        data: {
          businessId: business.id,
          day: availability.day,
          startTime: availability.startTime,
          endTime: availability.endTime,
        },
      });
    }
  }

  console.log(`Seed complete. Service ID: ${service.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
