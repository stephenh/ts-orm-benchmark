import { Column, type ColumnDescriptors, configureMetadata, type Entity as Entity2, EntityManager as EntityManager1, type EntityMetadata, KeySerde, PrimitiveSerde, setRuntimeConfig, SimpleFieldSerde } from "joist-orm";
import { Company } from "../Company.js";
import { User } from "../User.js";
import { companyConfig, newCompany, newUser, userConfig } from "../entities.js";

setRuntimeConfig({ temporal: false });

export class EntityManager extends EntityManager1<{}, Entity, unknown> {}

export interface Entity extends Entity2 {
  id: number;
  em: EntityManager;
}

const companyMetaColumns = { "id": new Column("id", false, true, false, false, true, () => companyMeta, new KeySerde("c", "int")), "name": new Column("name", false, false, false, false, true, undefined, new PrimitiveSerde("text")) } satisfies ColumnDescriptors;
const userMetaColumns = {
  "id": new Column("id", false, true, false, false, true, () => userMeta, new KeySerde("u", "int")),
  "name": new Column("name", false, false, false, false, true, undefined, new PrimitiveSerde("text")),
  "email": new Column("email", false, false, false, false, true, undefined, new PrimitiveSerde("text")),
  "createdAt": new Column("createdAt", true, false, false, false, true, undefined, new PrimitiveSerde("int")),
  "companyId": new Column("companyId", true, false, false, false, true, () => companyMeta, new KeySerde("c", "int")),
} satisfies ColumnDescriptors;

export const companyMeta: EntityMetadata<Company> = {
  cstr: Company,
  type: "Company",
  baseType: undefined,
  idType: "number",
  idDbType: "int",
  tagName: "c",
  tableName: "Company",
  supportsEmExecute: true,
  fields: {
    "id": { kind: "primaryKey", fieldName: "id", fieldIdName: undefined, required: true, serde: new SimpleFieldSerde("id", companyMetaColumns["id"]), immutable: true },
    "name": { kind: "primitive", fieldName: "name", fieldIdName: undefined, derived: false, required: true, protected: false, type: "string", serde: new SimpleFieldSerde("name", companyMetaColumns["name"]), immutable: false },
    "users": { kind: "o2m", fieldName: "users", fieldIdName: "userIds", required: false, otherMetadata: () => userMeta, otherFieldName: "company", otherColumnName: "companyId", serde: undefined, immutable: false },
  },
  columns: companyMetaColumns,
  allFields: {},
  fieldReadIndexes: { "id": 0, "name": 1 },
  fieldReadWordCount: 1,
  orderBy: undefined,
  timestampFields: { createdAt: undefined, updatedAt: undefined, deletedAt: undefined },
  config: companyConfig,
  factory: newCompany,
  baseTypes: [],
  subTypes: [],
  nonDeferredFkOrder: 1,
};

(Company as any).metadata = companyMeta;

export const userMeta: EntityMetadata<User> = {
  cstr: User,
  type: "User",
  baseType: undefined,
  idType: "number",
  idDbType: "int",
  tagName: "u",
  tableName: "User",
  supportsEmExecute: true,
  fields: {
    "id": { kind: "primaryKey", fieldName: "id", fieldIdName: undefined, required: true, serde: new SimpleFieldSerde("id", userMetaColumns["id"]), immutable: true },
    "name": { kind: "primitive", fieldName: "name", fieldIdName: undefined, derived: false, required: true, protected: false, type: "string", serde: new SimpleFieldSerde("name", userMetaColumns["name"]), immutable: false },
    "email": { kind: "primitive", fieldName: "email", fieldIdName: undefined, derived: false, required: true, protected: false, type: "string", serde: new SimpleFieldSerde("email", userMetaColumns["email"]), immutable: false },
    "createdAt": { kind: "primitive", fieldName: "createdAt", fieldIdName: undefined, derived: false, required: false, protected: false, type: "number", serde: new SimpleFieldSerde("createdAt", userMetaColumns["createdAt"]), immutable: false },
    "company": { kind: "m2o", fieldName: "company", fieldIdName: "companyId", derived: false, required: false, otherMetadata: userMetaColumns["companyId"].idMetadata!, otherFieldName: "users", serde: new SimpleFieldSerde("company", userMetaColumns["companyId"]), immutable: false },
  },
  columns: userMetaColumns,
  allFields: {},
  fieldReadIndexes: { "company": 0, "createdAt": 1, "email": 2, "id": 3, "name": 4 },
  fieldReadWordCount: 1,
  orderBy: undefined,
  timestampFields: { createdAt: undefined, updatedAt: undefined, deletedAt: undefined },
  config: userConfig,
  factory: newUser,
  baseTypes: [],
  subTypes: [],
  nonDeferredFkOrder: 2,
};

(User as any).metadata = userMeta;

export const allMetadata = [companyMeta, userMeta];
configureMetadata(allMetadata);
