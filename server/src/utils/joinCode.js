import crypto from "crypto";

export function makeJoinCode() {
  return crypto.randomBytes(4).toString("hex").toUpperCase().slice(0, 6);
}
