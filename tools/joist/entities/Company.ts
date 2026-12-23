import { CompanyCodegen } from "./entities.js";

import { companyConfig as config } from "./entities.js";

export class Company extends CompanyCodegen {}

// remove once you have actual rules/hooks
config.placeholder();
