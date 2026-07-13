import User from '../models/User.js';
import { formatUser } from '../utils/formatters.js';

export async function listUsers() {
  const users = await User.find().sort({ name: 1 });
  return users.map(formatUser);
}
