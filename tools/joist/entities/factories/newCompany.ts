import { type DeepNew, type FactoryOpts, newTestInstance } from "joist-orm";
import { Company, type EntityManager } from "../entities.js";

export function newCompany(em: EntityManager, opts: FactoryOpts<Company> = {}): DeepNew<Company> {
  return newTestInstance(em, Company, opts, {});
}
