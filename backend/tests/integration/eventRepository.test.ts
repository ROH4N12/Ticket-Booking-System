import { prisma } from '../../src/config/prisma';
import { DuplicateEventCodeError } from '../../src/errors/eventErrors';
import { PrismaEventRepository } from '../../src/repositories/eventRepository';
import { resetDatabase } from '../helpers/resetDatabase';

describe('PrismaEventRepository soft delete', () => {
  const repository = new PrismaEventRepository(prisma);

  const sampleData = {
    code: 'EVT100',
    name: 'Summer Rock Concert',
    venue: 'National Stadium',
    category: 'concert',
    startsAt: new Date('2027-06-15T18:00:00.000Z'),
    priceCents: 2500,
    seatsAvailable: 100,
  };

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('findById returns null for a soft-deleted event', async () => {
    const created = await repository.create(sampleData);
    await repository.softDelete(created.id, new Date('2026-12-11T10:00:00.000Z'));

    await expect(repository.findById(created.id)).resolves.toBeNull();
  });

  it('keeps the soft-deleted row in the Event table with all fields and deletedAt set', async () => {
    const created = await repository.create(sampleData);
    const deletedAt = new Date('2026-12-11T10:00:00.000Z');

    await repository.softDelete(created.id, deletedAt);

    const rawRow = await prisma.event.findUnique({ where: { id: created.id } });
    expect(rawRow).not.toBeNull();
    expect(rawRow?.code).toBe('EVT100');
    expect(rawRow?.name).toBe('Summer Rock Concert');
    expect(rawRow?.venue).toBe('National Stadium');
    expect(rawRow?.priceCents).toBe(2500);
    expect(rawRow?.seatsAvailable).toBe(100);
    expect(rawRow?.deletedAt).toEqual(deletedAt);
  });

  it('throws DuplicateEventCodeError when creating an event with a soft-deleted event code', async () => {
    const created = await repository.create(sampleData);
    await repository.softDelete(created.id, new Date('2026-12-11T10:00:00.000Z'));

    await expect(repository.create(sampleData)).rejects.toThrow(DuplicateEventCodeError);
  });
});
