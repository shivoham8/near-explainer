export function openHome(user) {
  return { screen: "home", name: user.name };
}

export function showError() {
  return { screen: "login", error: "Sign in failed" };
}
