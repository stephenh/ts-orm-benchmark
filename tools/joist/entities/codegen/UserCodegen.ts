import {
  BaseEntity,
  type Changes,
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
  hasOne,
  type IdOf,
  isLoaded,
  type JsonPayload,
  keyToTaggedId,
  type Lens,
  type Loaded,
  type LoadHint,
  loadLens,
  type ManyToOneReference,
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
  type CompanyId,
  type CompanyOrder,
  type Entity,
  EntityManager,
  newUser,
  type User,
  userMeta,
} from "../entities.js";

export type UserId = Flavor<number, "User">;

export interface UserFields {
  id: { kind: "primitive"; type: number; unique: true; nullable: never };
  name: { kind: "primitive"; type: string; unique: false; nullable: never; derived: false };
  email: { kind: "primitive"; type: string; unique: false; nullable: never; derived: false };
  createdAt: { kind: "primitive"; type: number; unique: false; nullable: undefined; derived: false };
  company: { kind: "m2o"; type: Company; nullable: undefined; derived: false };
}

export interface UserColumns {
  id: { fieldName: "id"; type: IdOf<User>; entity: User; nullable: false; insert: "optional"; update: false };
  name: { type: string; fieldName: "name"; nullable: false; insert: "required"; update: true };
  email: { type: string; fieldName: "email"; nullable: false; insert: "required"; update: true };
  createdAt: { type: number; fieldName: "createdAt"; nullable: true; insert: "optional"; update: true };
  companyId: {
    type: IdOf<Company>;
    entity: Company;
    fieldName: "company";
    nullable: true;
    insert: "optional";
    update: true;
  };
}

export interface UserOpts {
  name: string;
  email: string;
  createdAt?: number | null;
  company?: Company | CompanyId | null;
}

export interface UserIdsOpts {
  companyId?: CompanyId | null;
}

export interface UserFilter {
  id?: ValueFilter<UserId, never> | null;
  name?: ValueFilter<string, never>;
  email?: ValueFilter<string, never>;
  createdAt?: ValueFilter<number, null>;
  company?: EntityFilter<Company, CompanyId, FilterOf<Company>, null>;
}

export interface UserGraphQLFilter {
  id?: ValueGraphQLFilter<UserId>;
  name?: ValueGraphQLFilter<string>;
  email?: ValueGraphQLFilter<string>;
  createdAt?: ValueGraphQLFilter<number>;
  company?: EntityGraphQLFilter<Company, CompanyId, GraphQLFilterOf<Company>, null>;
  companyId?: ValueGraphQLFilter<CompanyId>;
}

export interface UserOrder {
  id?: OrderBy;
  name?: OrderBy;
  email?: OrderBy;
  createdAt?: OrderBy;
  company?: CompanyOrder;
}

export interface UserFactoryExtras {
}

export interface UserScopes {
}

export type UserScope = Scope<User, UserScopes>;

export const userConfig = new ConfigApi<User, {}>();

export const userScope = newScopeFn<User, UserScope>("User");

userConfig.addRule(newRequiredRule("name"));
userConfig.addRule(newRequiredRule("email"));

declare module "joist-core" {
  interface TypeMap {
    User: {
      entityType: User;
      filterType: UserFilter;
      gqlFilterType: UserGraphQLFilter;
      orderType: UserOrder;
      optsType: UserOpts;
      fieldsType: UserFields;
      columnsType: UserColumns;
      inheritanceType: never;
      supportsEmExecute: true;
      optIdsType: UserIdsOpts;
      factoryExtrasType: UserFactoryExtras;
      factoryOptsType: Parameters<typeof newUser>[1];
    };
  }
}

export abstract class UserCodegen extends BaseEntity<EntityManager, number, number> implements Entity {
  static readonly tagName = "u";
  static readonly metadata: EntityMetadata<User>;

  declare readonly __type: { 0: "User" };

  readonly company: ManyToOneReference<User, Company, undefined> = hasOne();

  get id(): UserId {
    return this.idMaybe ?? failNoIdYet("User");
  }

  get idMaybe(): UserId | undefined {
    return this.idDbMaybe as UserId | undefined;
  }

  get idTagged(): TaggedId {
    return this.idTaggedMaybe || failNoIdYet("User");
  }

  get idTaggedMaybe(): TaggedId | undefined {
    const id = this.idDbMaybe;
    return id === undefined ? undefined : keyToTaggedId(userMeta, id);
  }

  get idDbMaybe(): number | undefined {
    return (this.__readFields & 8) !== 0 ? this.__values.id : getColdField(this, "id", 3);
  }

  get name(): string {
    return (this.__readFields & 16) !== 0 ? this.__values.name : getColdField(this, "name", 4);
  }

  set name(name: string) {
    setField(this, 4, name);
  }

  get email(): string {
    return (this.__readFields & 4) !== 0 ? this.__values.email : getColdField(this, "email", 2);
  }

  set email(email: string) {
    setField(this, 2, email);
  }

  get createdAt(): number | undefined {
    return (this.__readFields & 2) !== 0 ? this.__values.createdAt : getColdField(this, "createdAt", 1);
  }

  set createdAt(createdAt: number | undefined) {
    setField(this, 1, createdAt);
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
  set(opts: Partial<UserOpts>): void {
    setOpts(this as any as User, opts);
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
  setPartial(opts: PartialOrNull<UserOpts>): void {
    setOpts(this as any as User, opts as OptsOf<User>, { partial: true });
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
  setDeepPartial(opts: DeepPartialOrNull<User>): Promise<void> {
    return updatePartial(this as any as User, opts);
  }

  /**
   * Details the field changes of the entity within the current unit of work.
   *
   * @see {@link https://joist-orm.io/features/changed-fields | Changed Fields} on the Joist docs
   */
  get changes(): Changes<User> {
    return newChangesProxy(this) as any;
  }

  /**
   * Traverse from this entity using a lens, and load the result.
   *
   * @see {@link https://joist-orm.io/advanced/lenses | Lens Traversal} on the Joist docs
   */
  load<U, V>(fn: (lens: Lens<User>) => Lens<U, V>, opts: { sql?: boolean } = {}): Promise<V> {
    return loadLens(this as any as User, fn, opts);
  }

  populate<const H extends LoadHint<User>>(
    opts: { hint: H & ValidLoadHint<User, H>; forceReload?: boolean },
  ): Promise<Loaded<User, H>>;
  /**
   * Hydrate this entity using a load hint
   *
   * @see {@link https://joist-orm.io/features/loading-entities#1-object-graph-navigation | Loading entities} on the Joist docs
   */
  populate<const H extends LoadHint<User>>(hint: H & ValidLoadHint<User, H>): Promise<Loaded<User, H>>;
  populate<const H extends LoadHint<User>, V>(
    opts: { hint: H & ValidLoadHint<User, H>; forceReload?: boolean },
    fn: (u: Loaded<User, H>) => V,
  ): Promise<V>;
  populate<const H extends LoadHint<User>, V>(
    hint: H & ValidLoadHint<User, H>,
    fn: (u: Loaded<User, H>) => V,
  ): Promise<V>;
  populate<const H extends LoadHint<User>, V>(
    hintOrOpts: any,
    fn?: (u: Loaded<User, H>) => V,
  ): Promise<Loaded<User, H> | V> {
    return this.em.populate(this as any as User, hintOrOpts, fn);
  }

  /**
   * Given a load hint, checks if it is loaded within the unit of work.
   *
   * Type Guarded via Loaded<>
   */
  isLoaded<const H extends LoadHint<User>>(hint: H): this is Loaded<User, H> {
    return isLoaded(this as any as User, hint);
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
  toJSON<const H extends ToJsonHint<User>>(hint: H & ValidJsonHint<User, H>): Promise<JsonPayload<User, H>>;
  toJSON(hint?: any): object {
    return !hint || typeof hint === "string" ? super.toJSON() : toJSON(this, hint);
  }
}
