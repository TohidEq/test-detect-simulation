
export function isLogAllow() {
  return (process.env.LOGS ?? "0") === "1" ? true : false;
}
