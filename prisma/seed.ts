import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

async function main() {
  // Generate 5 fake employees
  for (let i = 0; i < 5; i++) {
    const employee = await prisma.employee.create({
      data: {
        name: faker.name.fullName(),
        email: faker.internet.email(),
        phone: faker.phone.number('##########'), // Random 10-digit phone number
        team: faker.helpers.arrayElement(['Engineering', 'Marketing', 'HR', 'Sales']),
        status: faker.helpers.arrayElement(['Active', 'Inactive']),
      },
    });

    // Create 3 assets for each employee
    for (let j = 0; j < 3; j++) {
      await prisma.asset.create({
        data: {
          name: faker.commerce.productName(),
          description: faker.commerce.productDescription(),
          type: faker.helpers.arrayElement(['Mobile', 'Watch', 'Tab', 'MacMini', 'Laptop']),
          serial_no: faker.datatype.uuid(),
          device_assignment_id: employee.id, // Assign the asset to the current employee
          assignee: employee.name,
        },
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
