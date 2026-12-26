import {
  BaseEntity,
  type Changes,
  type Collection,
  ConfigApi,
  type DeepPartialOrNull,
  type EntityFilter,
  type EntityGraphQLFilter,
  type EntityMetadata,
  failNoIdYet,
  type FilterOf,
  type Flavor,
  getColdField,
  type GraphQLFilterOf,
  hasMany,
  type IdOf,
  isLoaded,
  type JsonPayload,
  keyToTaggedId,
  type Lens,
  type Loaded,
  type LoadHint,
  loadLens,
  newChangesProxy,
  newRequiredRule,
  newScopeFn,
  type OptsOf,
  type OrderBy,
  type PartialOrNull,
  type Scope,
  setField,
  setOpts,
  type TaggedId,
  toJSON,
  type ToJsonHint,
  updatePartial,
  type ValidJsonHint,
  type ValidLoadHint,
  type ValueFilter,
  type ValueGraphQLFilter,
} from "joist-orm";
import {
  type Company,
  companyMeta,
  type Entity,
  EntityManager,
  newCompany,
  type User,
  type UserId,
} from "../entities.js";

export type CompanyId = Flavor<number, "Company">;

export interface CompanyFields {
  id: { kind: "primitive"; type: number; unique: true; nullable: never };
  name: { kind: "primitive"; type: string; unique: false; nullable: never; derived: false };
  users: { kind: "o2m"; type: User };
}

export interface CompanyColumns {
  id: { fieldName: "id"; type: IdOf<Company>; entity: Company; nullable: false; insert: "optional"; update: false };
  name: { type: string; fieldName: "name"; nullable: false; insert: "required"; update: true };
}

export interface CompanyOpts {
  name: string;
  users?: User[];
}

export interface CompanyIdsOpts {
  userIds?: UserId[] | null;
}

export interface CompanyFilter {
  id?: ValueFilter<CompanyId, never> | null;
  name?: ValueFilter<string, never>;
  users?: EntityFilter<User, UserId, FilterOf<User>, null | undefined>;
}

export interface CompanyGraphQLFilter {
  id?: ValueGraphQLFilter<CompanyId>;
  name?: ValueGraphQLFilter<string>;
  users?: EntityGraphQLFilter<User, UserId, GraphQLFilterOf<User>, null | undefined>;
}

export interface CompanyOrder {
  id?: OrderBy;
  name?: OrderBy;
}

export interface CompanyFactoryExtras {
}

export interface CompanyScopes {
}

export type CompanyScope = Scope<Company, CompanyScopes>;

export const companyConfig = new ConfigApi<Company, {}>();

export const companyScope = newScopeFn<Company, CompanyScope>("Company");

companyConfig.addRule(newRequiredRule("name"));

declare module "joist-core" {
  interface TypeMap {
    Company: {
      entityType: Company;
      filterType: CompanyFilter;
      gqlFilterType: CompanyGraphQLFilter;
      orderType: CompanyOrder;
      optsType: CompanyOpts;
      fieldsType: CompanyFields;
      columnsType: CompanyColumns;
      inheritanceType: never;
      supportsEmExecute: true;
      optIdsType: CompanyIdsOpts;
      factoryExtrasType: CompanyFactoryExtras;
      factoryOptsType: Parameters<typeof newCompany>[1];
    };
  }
}

export abstract class CompanyCodegen extends BaseEntity<EntityManager, number, number> implements Entity {
  static readonly tagName = "c";
  static readonly metadata: EntityMetadata<Company>;

  declare readonly __type: { 0: "Company" };

  readonly users: Collection<Company, User> = hasMany();

  get id(): CompanyId {
    return this.idMaybe ?? failNoIdYet("Company");
  }

  get idMaybe(): CompanyId | undefined {
    return this.idDbMaybe as CompanyId | undefined;
  }

  get idTagged(): TaggedId {
    return this.idTaggedMaybe || failNoIdYet("Company");
  }

  get idTaggedMaybe(): TaggedId | undefined {
    const id = this.idDbMaybe;
    return id === undefined ? undefined : keyToTaggedId(companyMeta, id);
  }

  get idDbMaybe(): number | undefined {
    return (this.__readFields & 1) !== 0 ? this.__values.id : getColdField(this, "id", 0);
  }

  get name(): string {
    return (this.__readFields & 2) !== 0 ? this.__values.name : getColdField(this, "name", 1);
  }

  set name(name: string) {
    setField(this, 1, name);
  }

  /**
   * Partial update taking any subset of the entities fields.
   *
   * Unlike `set`, null is used as a marker to mean "unset this field", and undefined
   * is left as untouched.
   *
   * Collections are exhaustively set to the new values, however,
   * {@link https://joist-orm.io/features/partial-update-apis#incremental-collection-updates | Incremental collection updates} are supported.
   *
   * @example
   * ```
   * entity.setPartial({
   *   firstName: 'foo' // updated
   *   lastName: undefined // do nothing
   *   age: null // unset, (i.e. set it as undefined)
   * });
   * ```
   * @see {@link https://joist-orm.io/features/partial-update-apis | Partial Update APIs} on the Joist docs
   */
  set(opts: Partial<CompanyOpts>): void {
    setOpts(this as any as Company, opts);
  }

  /**
   * Partial update taking any subset of the entities fields.
   *
   * Unlike `set`, null is used as a marker to mean "unset this field", and undefined
   * is left as untouched.
   *
   * Collections are exhaustively set to the new values, however,
   * {@link https://joist-orm.io/features/partial-update-apis#incremental-collection-updates | Incremental collection updates} are supported.
   *
   * @example
   * ```
   * entity.setPartial({
   *   firstName: 'foo' // updated
   *   lastName: undefined // do nothing
   *   age: null // unset, (i.e. set it as undefined)
   * });
   * ```
   * @see {@link https://joist-orm.io/features/partial-update-apis | Partial Update APIs} on the Joist docs
   */
  setPartial(opts: PartialOrNull<CompanyOpts>): void {
    setOpts(this as any as Company, opts as OptsOf<Company>, { partial: true });
  }

  /**
   * Partial update taking any nested subset of the entities fields.
   *
   * Unlike `set`, null is used as a marker to mean "unset this field", and undefined
   * is left as untouched.
   *
   * Collections are exhaustively set to the new values, however,
   * {@link https://joist-orm.io/features/partial-update-apis#incremental-collection-updates | Incremental collection updates} are supported.
   *
   * @example
   * ```
   * entity.setDeepPartial({
   *   firstName: 'foo' // updated
   *   lastName: undefined // do nothing
   *   age: null // unset, (i.e. set it as undefined)
   *   books: [{ title: "b1" }], // create a child book
   * });
   * ```
   * @see {@link https://joist-orm.io/features/partial-update-apis | Partial Update APIs} on the Joist docs
   */
  setDeepPartial(opts: DeepPartialOrNull<Company>): Promise<void> {
    return updatePartial(this as any as Company, opts);
  }

  /**
   * Details the field changes of the entity within the current unit of work.
   *
   * @see {@link https://joist-orm.io/features/changed-fields | Changed Fields} on the Joist docs
   */
  get changes(): Changes<Company> {
    return newChangesProxy(this) as any;
  }

  /**
   * Traverse from this entity using a lens, and load the result.
   *
   * @see {@link https://joist-orm.io/advanced/lenses | Lens Traversal} on the Joist docs
   */
  load<U, V>(fn: (lens: Lens<Company>) => Lens<U, V>, opts: { sql?: boolean } = {}): Promise<V> {
    return loadLens(this as any as Company, fn, opts);
  }

  populate<const H extends LoadHint<Company>>(
    opts: { hint: H & ValidLoadHint<Company, H>; forceReload?: boolean },
  ): Promise<Loaded<Company, H>>;
  /**
   * Hydrate this entity using a load hint
   *
   * @see {@link https://joist-orm.io/features/loading-entities#1-object-graph-navigation | Loading entities} on the Joist docs
   */
  populate<const H extends LoadHint<Company>>(hint: H & ValidLoadHint<Company, H>): Promise<Loaded<Company, H>>;
  populate<const H extends LoadHint<Company>, V>(
    opts: { hint: H & ValidLoadHint<Company, H>; forceReload?: boolean },
    fn: (c: Loaded<Company, H>) => V,
  ): Promise<V>;
  populate<const H extends LoadHint<Company>, V>(
    hint: H & ValidLoadHint<Company, H>,
    fn: (c: Loaded<Company, H>) => V,
  ): Promise<V>;
  populate<const H extends LoadHint<Company>, V>(
    hintOrOpts: any,
    fn?: (c: Loaded<Company, H>) => V,
  ): Promise<Loaded<Company, H> | V> {
    return this.em.populate(this as any as Company, hintOrOpts, fn);
  }

  /**
   * Given a load hint, checks if it is loaded within the unit of work.
   *
   * Type Guarded via Loaded<>
   */
  isLoaded<const H extends LoadHint<Company>>(hint: H): this is Loaded<Company, H> {
    return isLoaded(this as any as Company, hint);
  }

  /**
   * Build a type-safe, loadable and relation aware POJO from this entity, given a hint.
   *
   * Note: As the hint might load, this returns a Promise
   *
   * @example
   * ```
   * const payload = await a.toJSON({
   *   id: true,
   *   books: { id: true, reviews: { rating: true } }
   * });
   * ```
   * @see {@link https://joist-orm.io/advanced/json-payloads | Json Payloads} on the Joist docs
   */
  toJSON(): object;
  toJSON<const H extends ToJsonHint<Company>>(hint: H & ValidJsonHint<Company, H>): Promise<JsonPayload<Company, H>>;
  toJSON(hint?: any): object {
    return !hint || typeof hint === "string" ? super.toJSON() : toJSON(this, hint);
  }
}
