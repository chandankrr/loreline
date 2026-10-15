import { initContract } from "@ts-rest/core";

import { authenticationContract } from "./auth.js";
import { bookContract } from "./book.js";
import { folderContract } from "./folder.js";
import { healthContract } from "./health.js";

const c = initContract();

export const apiContract = c.router({
  health: healthContract,
  authentication: authenticationContract,
  folder: folderContract,
  book: bookContract,
});
