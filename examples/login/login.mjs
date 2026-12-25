import { openHome, showError } from "./views.mjs";

export function finishLogin(user) {
  if (user) {
    return openHome(user);
  } else {
    return showError();
  }
}
