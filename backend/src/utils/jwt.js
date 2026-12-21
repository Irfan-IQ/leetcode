import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

export function signAuthToken(payload) {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

export function verifyAuthToken(token) {
  return jwt.verify(token, config.jwtSecret);
}
