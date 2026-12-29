import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export const hashPassword = (password, salt = randomBytes(8).toString("hex")) =>
  `${salt}:${scryptSync(password, salt, 32).toString("hex")}`;

export const verifyPassword = (password, stored) => {
  const [salt, hash] = stored.split(":");
  return timingSafeEqual(Buffer.from(hash, "hex"), scryptSync(password, salt, 32));
};
