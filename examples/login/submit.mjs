import { finishLogin } from "./login.mjs";

// An upstream identity check has already supplied a user or null.
export function submitLogin(user) {
  return finishLogin(user);
}
