import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../src/generated/prisma/client'

const url = process.env.DATABASE_URL!
const adapter = new PrismaPg(url)
const prisma = new PrismaClient({ adapter })

async function main() {
  const players = ['김요한', '조승희', '백선미', '조혜진', '조율']
  for (const name of players) {
    await prisma.player.upsert({
      where: { id: players.indexOf(name) + 1 },
      update: {},
      create: { name },
    })
  }
  console.log('Seeded 5 players')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
