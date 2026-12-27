# TypeScript ORM benchmarks

What a TypeScript ORM costs you on one real PostgreSQL round trip, in time and in memory, and which mistakes it catches before you run it.

Every entry runs the same seven-step lifecycle over the same `Company`/`User` schema in its own idiomatic API, measured against hand-written `raw pg` and `bun sql` floors, so what you read is the ORM's cost and not Postgres'. Every tool is also [compiled against the same ordinary mistakes](#type-safety) in its queries. Every tool with a hand-written model is also scored on its entity definitions and [renamed with its own tooling](#rename-safety). The same lifecycle is [run on Bun and Node](#runtimes) and [weighed for what it allocates](#memory).

I wrote UQL, so read the tables rather than my summary of them. Clone it and check: that is what the [method](#method) is for.

**[Interactive charts](https://rogerpadilla.github.io/ts-orm-benchmark/chart.html)** · **[Write-up](https://uql-orm.dev/blog/what-orms-really-cost)**

## Results

<!-- bench:env -->
> PostgreSQL 19.0, Bun 1.5.0, Node 26.13.1, 12th Gen Intel(R) Core(TM) i9-12900K, December 2026. Medians over 2000 rounds after 250 warmup, in turns, one process per entry and runtime. ± is the 95% interval. Other programs held 0.7 of 24 cores.
<!-- /bench:env -->

<!-- bench:versions -->
_Versions: [Drizzle](https://orm.drizzle.team) 0.45.4 · [Joist](https://joist-orm.io) 2.5.0-next.144 · [MikroORM](https://mikro-orm.io) 7.2.16 · [Prisma](https://www.prisma.io) 8.0.1 · [Sequelize](https://sequelize.org) 6.37.8 · [TypeORM](https://typeorm.io) 1.1.4 · [UQL](https://uql-orm.dev) 1.0.3 · pg 8.23.1 · TypeScript 7.1.2._
<!-- /bench:versions -->

<!-- bench:ranking -->
| # | Entry | Adds µs | Total µs |
| --- | --- | --- | --- |
| ref | _bun sql_ | floor | 750 |
| ref | _raw pg_ | floor | 891 |
| 1 | **Joist** | +226 ± 17 | 1122 |
| 2 | UQL | +338 ± 18 | 1233 |
| 3 | UQL (bunSql) | +376 ± 15 | 1132 |
| 3 | TypeORM | +404 ± 15 | 1303 |
| 3 | Drizzle | +407 ± 16 | 1301 |
| 6 | Drizzle (bunSql) | +448 ± 15 | 1196 |
| 7 | Sequelize | +655 ± 22 | 1561 |
| 8 | MikroORM | +1626 ± 26 | 2529 |
| 8 | Prisma | +1635 ± 25 | 2541 |
<!-- /bench:ranking -->

Places are by `Adds`, not by total, so a lower total can sit further down when the two floors differ. Entries share a place when their 95% intervals overlap: an equal number is a difference this run cannot resolve, not a tie broken in someone's favour.

<!-- bench:headline -->
What the ORM itself adds spans 7.2x: 226µs for Joist, 1635µs for Prisma. Totals span only 2.3x, because every entry pays the same database cost.
<!-- /bench:headline -->

### Per step

<!-- bench:steps -->
| Entry (µs) | insert | read | nested | Total, 7 steps | Adds |
| --- | --- | --- | --- | --- | --- |
| _[bun sql](https://bun.sh/docs/api/sql)_ | 212 | 154 | 192 | 750 | floor |
| _[raw pg](https://node-postgres.com)_ | 229 | 204 | 233 | 891 | floor |
| [Joist](https://joist-orm.io) | 358 | 203 | **268** | **1122** | **+226** |
| [UQL](https://uql-orm.dev) | 255 | 227 | 459 | 1233 | +338 |
| [UQL (bunSql)](https://uql-orm.dev) | **239** | **194** | 429 | 1132 | +376 |
| [TypeORM](https://typeorm.io) | 283 | 294 | 369 | 1303 | +404 |
| [Drizzle](https://orm.drizzle.team) | 307 | 243 | 461 | 1301 | +407 |
| [Drizzle (bunSql)](https://orm.drizzle.team) | 294 | 204 | 436 | 1196 | +448 |
| [Sequelize](https://sequelize.org) | 285 | 342 | 502 | 1561 | +655 |
| [MikroORM](https://mikro-orm.io) | 266 | 731 | 943 | 2529 | +1626 |
| [Prisma](https://www.prisma.io) | 435 | 733 | 779 | 2541 | +1635 |
<!-- /bench:steps -->

insert is an INSERT of 10 rows returning their ids, read a SELECT with a WHERE, a sort and LIMIT 200, nested a SELECT of 50 parents with their children. The other four steps, two updates and deletes by id and two single-row reads, are asserted every round and count in the total, but separate the field by too little to have a column.

### The nested read, as each entry writes it

Lifted out of each tool's `flow.ts`, so what is shown is what ran; the other six steps are beside it.

<details>
<summary>50 parents with their children, in each entry's own API</summary>

<!-- bench:samples -->
```ts
// bun sql
{
  const rows: FlatRow[] = await sql`
    SELECT c.id AS "cId", c.name AS "cName", u.id AS "uId", u.name AS "uName"
    FROM "Company" c LEFT JOIN "User" u ON u."companyId" = c.id
    WHERE c.id <= ${NESTED_LIMIT} ORDER BY c.id
  `;
  return nestFlatRows(rows);
}

// raw pg
nestFlatRows(
  (
    await db.query<FlatRow>(
      `SELECT c.id "cId", c.name "cName", u.id "uId", u.name "uName"
       FROM "Company" c LEFT JOIN "User" u ON u."companyId" = c.id
       WHERE c.id <= $1 ORDER BY c.id`,
      [NESTED_LIMIT],
    )
  ).rows,
)

// Drizzle, Drizzle (bunSql)
db.query.Company.findMany({
  columns: { id: true, name: true },
  with: { users: { columns: { id: true, name: true } } },
  where: (t, { lte }) => lte(t.id, NESTED_LIMIT),
  orderBy: (t, { asc: a }) => a(t.id),
})

// Joist
em().find(Company, { id: { lte: NESTED_LIMIT } }, { populate: 'users', orderBy: { id: 'ASC' } })

// MikroORM
fork().find(
  MikroCompanySchema,
  { id: { $lte: NESTED_LIMIT } },
  { fields: ['id', 'name', 'users.id', 'users.name'], populate: ['users'], orderBy: { id: 'ASC' } },
)

// Prisma
Company.select('id', 'name')
  .include('users', (users) => users.select('id', 'name'))
  .where((company) => company.id.lte(NESTED_LIMIT))
  .orderBy((company) => company.id.asc())
  .all()

// Sequelize
SqCompany.findAll({
  attributes: ['id', 'name'],
  include: [{ model: SqUser, as: 'users', attributes: ['id', 'name'] }],
  where: { id: { [Op.lte]: NESTED_LIMIT } },
  order: [['id', 'ASC']],
})

// TypeORM
companies.find({
  select: { id: true, name: true, users: { id: true, name: true } },
  relations: { users: true },
  where: { id: LessThanOrEqual(NESTED_LIMIT) },
  order: { id: 'ASC' },
})

// UQL, UQL (bunSql)
q.findMany(Company, {
  $select: { id: true, name: true },
  $populate: { users: { $select: { id: true, name: true } } },
  $where: { id: { $lte: NESTED_LIMIT } },
  $sort: { id: 1 },
})
```
<!-- /bench:samples -->

</details>

## Type safety

What an ORM costs when you get a name or a type wrong. Ordinary mistakes, written in each tool's own API, each compiled in a copy of its file where it is the only one, to see whether the compiler objects.

### Queries

The mistakes in each tool's `queries.ts` ([UQL's](tools/uql/queries.ts), for one), against the same model the benchmark runs.

<!-- bench:type-safety -->
| Mistake | [Drizzle](https://orm.drizzle.team) | [Joist](https://joist-orm.io) | [MikroORM](https://mikro-orm.io) | [Prisma](https://www.prisma.io) | [Sequelize](https://sequelize.org) | [TypeORM](https://typeorm.io) | [UQL](https://uql-orm.dev) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Misspelled column in the projection | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ |
| Misspelled column in the filter | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| String value against a numeric column | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ |
| Text operator against a numeric column | ❌ | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ |
| Misspelled column in the sort | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ |
| Sum over a text column | ❌ | ✅ | ❌ | ✅ | ❌ | ✅ | ✅ |
| Misspelled column inside a loaded relation | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ |
| Misspelled column in inserted data | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Required column left out of inserted data | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |
| Number written into a text column | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Reading a column the projection left out | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ |
| Reading a misspelled column off a loaded relation | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Caught** | 10 of 12 | **12 of 12** | 10 of 12 | **12 of 12** | 6 of 12 | 10 of 12 | **12 of 12** |
<!-- /bench:type-safety -->

TypeScript 6.0 stopped reporting excess properties on an object literal checked against a mapped type over an inferred type parameter, and 7 inherits it, so a projection written that way lets a misspelling through.

```ts
type Subset<T, U> = { [K in keyof T]: K extends keyof U ? T[K] : never };
declare function findMany<T extends Args>(args: Subset<T, Args>): T;
findMany({ select: { id: true, emial: true } }); // 5.9.3 errors; 6.0.3 and 7.0.2 are silent
```

Drizzle's `db.query` is written that way, which is why its flat probes use `db.select()`, the builder its timed read uses: a misspelling there is a property access, and those are still caught.

### Definitions

The mistakes in each tool's `definitions.ts`, made declaring the entities themselves: a `Company`/`User` model with what most schemas need, an enum, defaults, an optimistic lock, a generated column, a foreign key and an index. UQL is scored in both of its forms, decorators on a class and a schema its row is derived from. Prisma's model is not TypeScript, so `prisma contract emit` checks it, which is what writes the types its queries compile against. It accepts a foreign key of another type than the key it references, which Prisma 7's validator refused. Joist has no column: it generates its entities from the database's own schema, so it has no definitions to get wrong.

<!-- bench:definition-safety -->
| Mistake | [Drizzle](https://orm.drizzle.team) | [MikroORM](https://mikro-orm.io) | [Prisma](https://www.prisma.io) | [Sequelize](https://sequelize.org) | [TypeORM](https://typeorm.io) | [UQL (decorators)](https://uql-orm.dev) | [UQL (schema)](https://uql-orm.dev) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Misspelled option on a column | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Text length on a numeric column | ✅ | ❌ | ✅ | ❌ | ❌ | ✅ | ✅ |
| Default of the wrong type | ✅ | ❌ | ✅ | ❌ | ❌ | ✅ | ✅ |
| Default outside the column's enum | ✅ | ❌ | ✅ | ❌ | ❌ | ✅ | ✅ |
| Declared type disagreeing with its column | - | - | - | ❌ | ❌ | ✅ | - |
| Nullable column declared always present | - | - | - | ❌ | ❌ | ✅ | - |
| Optimistic lock on a text column | - | ❌ | - | - | ❌ | ✅ | ✅ |
| Generated column reading a misspelled column | ✅ | ❌ | - | - | ❌ | ✅ | ✅ |
| Foreign key naming a missing column | ✅ | - | ✅ | ❌ | ❌ | ✅ | ✅ |
| Foreign key of another type than the key it references | ❌ | - | ❌ | ❌ | ❌ | ✅ | ✅ |
| Inverse side naming a missing relation | ❌ | ✅ | ✅ | - | ❌ | ✅ | ✅ |
| Index on a missing column | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ |
| **Caught** | 7 of 9 | 3 of 8 | 7 of 8 | 1 of 9 | 1 of 12 | **12 of 12** | **10 of 10** |
| **Instantiations** to check the model | 14,897 | 3,304 | - | 18,788 | **43** | 9,323 | 4,543 |
<!-- /bench:definition-safety -->

`-` the API cannot express the mistake: a row type derived from the definition cannot disagree with it, and a relation that owns its column leaves no other member to name or type it. Neither credited nor counted against, so each entry is scored of the mistakes it can make.

## Rename safety

What an ORM costs when you rename a field: here `emailAddress` to `email`, `employerId` to `workplaceId` and `employer` to `workplace`. Each entry's model and every place that names three of its members are in the tool's `renames/`, written the most rename-friendly way its API allows, then renamed with that tool's own rename: TypeScript's language server, or Prisma's for its contract. For TypeORM that way is its decorators, whose inverse side takes a callback where an entity schema takes a string; they need `experimentalDecorators`, which UQL's standard decorators cannot share a project with, so [tools/typeorm/renames/](tools/typeorm/renames/) has its own. A rename takes the column with the field, which is what every entry maps by default; Prisma's server also adds `@map` to keep the old column, and that edit is left out. Joist has no column here either: you rename a field with a migration and a new codegen, not with a language server.

[uql-orm.dev/rename-safety](https://uql-orm.dev/rename-safety) shows these files and renames them live, in the same editor tabs as its type-safety page.

<!-- bench:rename-safety -->
| Mention | [Drizzle](https://orm.drizzle.team) | [MikroORM](https://mikro-orm.io) | [Prisma](https://www.prisma.io) | [Sequelize](https://sequelize.org) | [TypeORM](https://typeorm.io) | [UQL](https://uql-orm.dev) |
| --- | --- | --- | --- | --- | --- | --- |
| **Definitions** |  |  |  |  |  |  |
| Index on the field | ✅ | ⚠️ | ✅ | ❌ | ✅ | ✅ |
| Composite unique index | ✅ | ⚠️ | ✅ | ❌ | ✅ | ✅ |
| Covering index column | - | ⚠️ | - | - | - | ✅ |
| Foreign key of a relation | ✅ | ❌ | ✅ | ❌ | ❌ | ✅ |
| Inverse side of a relation | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ |
| **SQL in definitions** |  |  |  |  |  |  |
| Expression index | ✅ | ⚠️ | ❌ | ❌ | - | ✅ |
| Partial index condition | ✅ | ⚠️ | ❌ | ❌ | ❌ | ✅ |
| Check constraint | ✅ | ⚠️ | ❌ | - | ❌ | ✅ |
| Generated column | ✅ | ❌ | - | - | ❌ | ✅ |
| **Queries** |  |  |  |  |  |  |
| Field in the projection | ✅ | ⚠️ | ⚠️ | ❌ | ✅ | ✅ |
| Field in the filter | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ |
| Field in the sort | ✅ | ⚠️ | ⚠️ | ❌ | ✅ | ✅ |
| Field inside a loaded relation | ⚠️ | ⚠️ | ⚠️ | ❌ | ✅ | ✅ |
| Relation loaded by name | ⚠️ | ⚠️ | ⚠️ | ❌ | ✅ | ✅ |
| Field in inserted data | ⚠️ | ✅ | ⚠️ | ✅ | ✅ | ✅ |
| Field in updated data | ⚠️ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ |
| Foreign key in a grouped count | ✅ | ⚠️ | ⚠️ | ❌ | ❌ | ✅ |
| Field read off the result | ✅ | ✅ | ⚠️ | ✅ | ✅ | ✅ |
| **Raw SQL in a query** |  |  |  |  |  |  |
| Raw SQL in a filter | ✅ | ❌ | ⚠️ | ❌ | ✅ | ✅ |
| **Followed** | 14 | 3 | 4 | 4 | 12 | 19 |
| **Flagged by the compiler** | 4 | 13 | 10 | 0 | 0 | 0 |
| **Silently left behind** | 0 | 3 | 3 | 12 | 5 | 0 |
<!-- /bench:rename-safety -->

✅ the rename edited it. ⚠️ it was left behind and the renamed code no longer compiles there. ❌ it was left behind and still compiles, so it breaks at run time or in the next migration. `-` the entry has no way to declare it.

## Runtimes

The run behind the tables above, on both runtimes: one bundle built by Bun, so the runtime is the only variable, and the two take turns through the whole run. p50 is the total above; p99 is one slow lifecycle in a hundred. The `(bunSql)` rows are not here, since that client is a Bun API.

<!-- bench:runtimes -->
| Entry (µs) | Bun p50 | Bun p99 | Node p50 | Node p99 |
| --- | --- | --- | --- | --- |
| [raw pg](https://node-postgres.com) | **891** | **1488** | 995 | 1610 |
| [Joist](https://joist-orm.io) | **1122** | **2198** | 1273 | 2253 |
| [UQL](https://uql-orm.dev) | **1233** | **1872** | 1365 | 2679 |
| [TypeORM](https://typeorm.io) | **1303** | **2296** | 1565 | 2875 |
| [Drizzle](https://orm.drizzle.team) | **1301** | **2058** | 1614 | 2506 |
| [Sequelize](https://sequelize.org) | **1561** | **2905** | 2135 | 3091 |
| [MikroORM](https://mikro-orm.io) | **2529** | **4516** | 3430 | 5138 |
| [Prisma](https://www.prisma.io) | **2541** | **3879** | 2909 | 6473 |
<!-- /bench:runtimes -->

## Memory

How much heap each entry allocates to serve one lifecycle, which is pressure on the collector rather than memory that stays. Measured on Node: V8's counter moves on allocation rather than at a collection, where on Bun a hundred thousand fresh objects read as zero bytes.

<!-- bench:memory-env -->
> PostgreSQL 19.0, Node 26.13.1, 12th Gen Intel(R) Core(TM) i9-12900K, December 2026. Median KB allocated per step over 60 rounds after 1000 warmup. No entry lost more than 6% of its samples to a collection, and the most any heap had grown after another 60 rounds, collected, was 0KB.
<!-- /bench:memory-env -->

<!-- bench:memory -->
| Entry (KB) | insert | read | nested | Total, 7 steps | Adds |
| --- | --- | --- | --- | --- | --- |
| _[raw pg](https://node-postgres.com)_ | 12 | 110 | 122 | 278 | floor |
| [UQL](https://uql-orm.dev) | **45** | 135 | **92** | **382** | **+104** |
| [Joist](https://joist-orm.io) | 108 | **126** | 231 | 611 | +333 |
| [Drizzle](https://orm.drizzle.team) | 112 | 266 | 230 | 720 | +442 |
| [TypeORM](https://typeorm.io) | 102 | 317 | 515 | 1067 | +789 |
| [Sequelize](https://sequelize.org) | 80 | 438 | 596 | 1299 | +1021 |
| [MikroORM](https://mikro-orm.io) | 64 | 1259 | 1669 | 3220 | +2942 |
| [Prisma](https://www.prisma.io) | 308 | 2670 | 1446 | 4757 | +4479 |
<!-- /bench:memory -->

## Method

- PostgreSQL runs natively, never in a container: a VM between client and server puts its latency into `Adds` instead of cancelling against the floor.
- For the figures above, Postgres kept its data on an in-memory disk (tmpfs), with its default settings. We pinned the benchmark to eight performance cores with `taskset -c 0,2,4,6,8,10,12,14`, so that no worker lands on the i9's slower efficiency cores. Postgres itself wasn't pinned.
- One connection each, no pooling, and each entry on its own idiomatic API: `.returning()` for Drizzle, `em.find` for MikroORM, `createAll` for Prisma, `insertMany` for UQL. A single row is read through each tool's own call for one (`findOneById`, `first`, `findOne`, `findByPk`), and an update or delete by id reports how many rows it reached, with no `RETURNING`. MikroORM gets a fresh `em.fork()` per operation, as its [identity-map docs](https://mikro-orm.io/docs/identity-map) call for, so no Unit-of-Work state piles up across the run. Its insert is the one step on `createQueryBuilder`: `em.insertMany` emits the same single `INSERT ... RETURNING "id"` but returns only the first id, so the step could not assert all ten rows through it. Prisma and Joist need codegen, and both reach Postgres through `pg` like the rest.
- Joist reads through `em.find` and `em.findOne`, on a new `EntityManager` per operation. Both load whole rows, so its nested and single-row reads also fetch each user's `email`, `companyId` and `createdAt`. The other entries select at most `id` and `name` there. It inserts entities, with `em.create` and `em.flush`. The flush passes `transaction: false`, because Joist opens a transaction by default and no other entry uses one for its insert. It still fetches the ten ids before the insert, so it takes two round trips where every other entry takes one. Its update and delete go through `em.execute`, one statement each. Joist also prepares a query on its fifth run, which is its default, so Postgres skips parsing its SQL. The `raw pg` floor sends every query unprepared.
- Joist runs with its `lazyRows` option, which is off by default and decodes a column on its first read. The clock stops when the call returns, so Joist's time and memory figures leave out most of that decoding. The other entries' figures include theirs.
- Entity definitions are each ORM's current API: MikroORM 7 keeps its decorators in a separate package this does not install, TypeORM's need `experimentalDecorators`, which UQL's standard decorators cannot share, so UQL declares its columns with its `f` builders. Built once at startup, off the query path.
- Timed and scored through the same API, at `strict`, against the same entities and the same columns, except where Joist loads whole rows. Drizzle reaches its flat reads through `db.select()` and its nested read through `db.query`, in both halves, because those are the APIs its version offers for each job. Joist's `em.find` has no projection, so its projection mistakes use `em.query`, and the one inside a relation uses `toJSON`.
- The nested read is one statement for every entry but Joist and MikroORM, which select the parents and then the children by their parents' ids. Postgres is local here, so the second round trip is cheap; over a network it would not be, and both would lose ground. Drizzle, Prisma and UQL have Postgres build the children as JSON, so their client reads 50 rows where the floor's join reads 200.
- Every entry runs in a process of its own per runtime and loads only its own tool, so no other tool's garbage or compiled code lands on it. After warming up they take turns, 25 rounds each and in a new order every cycle. What a tool adds is its turn less its floor's turn of the same cycle, and the figure is the median of those differences, so a machine that slows down slows both halves and cancels out. Only one ever runs, and the first 3 rounds of a turn are not recorded.
- A run does not start while other programs hold more than a quarter of the cores, and what they held is in the caption. It is refused at the end if over a fifth of a driver's own turns took half as long again as its median, which means something else loaded the machine partway. Only the drivers are judged, so whether a run is kept never depends on how an ORM did in it.
- All seven steps assert on the rows they return, every round, though only three have a column: a step that quietly does nothing fails instead of winning. CI runs `--verify` on every push.
- Medians, never means, so one GC pause cannot decide a number. A total is the median round, not the sum of the step medians beside it. In the memory table it is that sum, since a round with a discarded step has no total.
- No collection is forced while weighing: collecting frees compiled code and the rounds after it pay for it. A step a collection landed in is discarded, never corrected.
- Each type mistake is compiled in a copy of its file where it is the only one, and a copy with every mistake corrected has to compile clean, so a red mark is a missing check and never a broken file.
- Every figure comes from `results/`, one file per check with the date, versions and machine it was measured on. The report is refused if they are not all of the same versions.

## What this does not measure

One connection, one machine, one schema, one database. Nothing here speaks to pooling or concurrency, HTTP and SSR, cold start, bundle size, transaction throughput, joins deeper than the nested read's single relation, or any database but PostgreSQL. Nor to migrations, tooling, ecosystem, or how pleasant any of it is to live with. The memory table is allocation per request, not resident set: what an idle process holds it does not measure.

An ORM that places last here can still be the right call on any of those.

## Run it

You need [Bun](https://bun.sh), Node and a PostgreSQL you can reach.

```bash
git clone https://github.com/rogerpadilla/ts-orm-benchmark.git
cd ts-orm-benchmark
bun install

export DATABASE_URL=postgres://localhost:5432/postgres
bun run bench
bun run bench.memory
bun run bench.types
bun run bench.renames
bun run report
```

Each check writes its file in `results/`, and `report` renders them all into this README and `report.json`, whose blocks and chart rows are there for anyone showing these numbers elsewhere. Changing how the report reads needs no new measurement. Run the first two on an idle machine that cannot sleep: `caffeinate -dimsu bun run bench` on macOS.

| Flag | Takes it | Does |
| --- | --- | --- |
| `--iterations <n>` | `bench`, `bench.memory` | Measured rounds. Fewer than the default holds the medians, not the p99 |
| `--warmup <n>` | `bench`, `bench.memory` | Rounds each worker runs first, unrecorded |
| `--verify` | every check | Asserts every step or probe and writes nothing; what CI runs |
| `--check` | `report` | Fails if the README or `report.json` is behind `results/` |

## Adding an ORM

Everything about a tool is in `tools/<tool>/`. Add the package as a `devDependency`, copy the folder of the closest tool, and list it in [tools/index.ts](tools/index.ts).

| File | Holds |
| --- | --- |
| `tool.ts` | Its name, link, colour, package and drivers |
| `schema.ts` | The `Company` and `User` model, with the columns of [scripts/fixture.ts](scripts/fixture.ts) |
| `client.ts` | One connection per driver |
| `flow.ts` | The seven steps of [tools/lifecycle.ts](tools/lifecycle.ts) |
| `queries.ts`, `definitions.ts` | The mistakes of [scripts/catalogue.ts](scripts/catalogue.ts) |
| `renames/` | A model of its own and the mentions of the same catalogue |

A tool that generates its model from the database, as Joist does, has `entities/` in place of `schema.ts`. It has no `definitions.ts` or `renames/`, and its `tool.ts` lists no definitions. After changing the tables in [scripts/fixture.ts](scripts/fixture.ts), run `bun run bench --verify` to create them, even if a step then fails on the old entities. Then run `bunx joist-codegen` in `tools/joist/`, with `DATABASE_URL` pointing at the `ts_orm_bench` database.

## License

[MIT](LICENSE.md)
