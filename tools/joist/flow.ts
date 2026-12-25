import { table } from 'joist-orm';
import type { PostgresDriver } from 'joist-orm/pg';
import { type Flow, NESTED_LIMIT, NEW_USERS, READ_LIMIT, UPDATE_NAME } from '../lifecycle';
import { Company, EntityManager, User } from './entities';

export function flowOf(driver: PostgresDriver): Flow {
  // Each operation gets a new `EntityManager`, because `find` doesn't refresh an entity that is already loaded.
  // I.e. `read` loads user 1, then `update` renames that row in SQL. With a shared `EntityManager`, `readAgain`
  // would return the old name. Joist's docs: https://joist-orm.io/features/entity-manager
  const em = () => new EntityManager({}, driver);
  const u = table(User);
  return {
    insert: () => insertUsers(em()),
    read: () => em().find(User, { company: { id: { gt: 0 } } }, { orderBy: { id: 'ASC' }, limit: READ_LIMIT }),
    update: async () => (await em().execute({ update: u, set: { name: UPDATE_NAME }, where: u.id.eq(1) })).rowCount,
    readAgain: () => em().findOne(User, { id: 1 }),
    nested: () => em().find(Company, { id: { lte: NESTED_LIMIT } }, { populate: 'users', orderBy: { id: 'ASC' } }),
    delete: async () => (await em().execute({ delete: u, where: u.id.eq(1) })).rowCount,
    readEmpty: () => em().findOne(User, { id: 1 }),
  };
}

/** Inserts the new users as entities, and returns them with their ids. */
async function insertUsers(em: EntityManager): Promise<User[]> {
  const users = NEW_USERS.map((user) => {
    return em.create(User, {
      name: user.name,
      email: user.email,
      company: user.companyId,
      createdAt: user.createdAt,
    });
  });
  // Joist opens a transaction for every flush by default. The other entries send their insert without one, so skip it
  // here too, to compare the same work.
  await em.flush({ transaction: false });
  return users;
}
