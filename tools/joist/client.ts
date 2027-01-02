import { PostgresDriver } from 'joist-orm/pg';
import pg from 'pg';
import type { Session } from '../lifecycle';
import { flowOf } from './flow';

export async function openPg(connectionString: string): Promise<Session> {
  const pool = new pg.Pool({ connectionString, max: 1 });
  // `lazyRows` decodes a column on its first read. For most columns that is after the clock stops: README, "Method".
  const driver = new PostgresDriver(pool, { lazyRows: true });
  return { flow: flowOf(driver), close: () => pool.end() };
}
