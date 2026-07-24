// import { PrismaClient } from "@prisma/client";
// import { PrismaClient } from "../generated/prisma/client";
// import { PrismaNeon } from "@prisma/adapter-neon";
// import { neon } from "@neondatabase/serverless";

// const connectionString = process.env.DATABASE_URL!;
// const sql = neon(connectionString);
// const adapter = new PrismaNeon({ sql });

// const prismaClientSingleton = () => {
//   return new PrismaClient({ adapter });
// };

// declare global {
//   var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
// }

// const prisma = globalThis.prisma ?? prismaClientSingleton();

// export default prisma;
// globalThis.prisma = prisma;

import { PrismaClient } from "../generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaNeon({ connectionString });

const prismaClientSingleton = () => {
  return new PrismaClient({ adapter });
};

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

const prisma = globalThis.prisma ?? prismaClientSingleton();

export default prisma;
globalThis.prisma = prisma;
