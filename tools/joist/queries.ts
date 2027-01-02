import { table, toJSON } from 'joist-orm';
import { Company, type EntityManager, User } from './entities';

declare const em: EntityManager;

const u = table(User);

// Misspelled column in the projection | emial -> email
await em.query({ from: u, select: { id: u.id, email: u.emial } });

// Misspelled column in the filter | createdat -> createdAt
await em.find(User, { createdat: { gt: 0 } });

// String value against a numeric column | 'one' -> 1
await em.find(User, { createdAt: 'one' });

// Text operator against a numeric column | like: 'abc' -> gt: 1
await em.find(User, { createdAt: { like: 'abc' } });

// Misspelled column in the sort | idd -> id
await em.find(User, {}, { orderBy: { idd: 'ASC' } });

// Sum over a text column | name -> id
await em.query({ from: u, select: u.name.sum() });

// Misspelled column inside a loaded relation | nmae -> name
await toJSON(await em.find(Company, {}), { id: true, users: { nmae: true } });

// Misspelled column in inserted data | emails -> email
em.create(User, { name: 'New User', emails: 'new@example.com' });

// Required column left out of inserted data | 'New User' } -> 'New User', email: 'new@example.com' }
em.create(User, { name: 'New User' });

// Number written into a text column | 42 -> 'Updated Name'
await em.execute({ update: u, set: { name: 42 }, where: u.id.eq(1) });

// Reading a column the projection left out | user.email -> user.name
const [user] = await em.query({ from: u, select: { id: u.id, name: u.name } });
export const unselected = user.email;

// Reading a misspelled column off a loaded relation | .nmae -> .name
const [company] = await em.find(Company, {}, { populate: 'users' });
export const nested = company.users.get[0].nmae;
