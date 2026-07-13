import { AppError } from '../errors/AppError.js';
import User from '../models/User.js';
import { isValidObjectId } from './objectId.js';

export async function findUserOrThrow(userId, fieldName) {
  if (!isValidObjectId(userId)) {
    throw new AppError('VALIDATION_ERROR', `Invalid ${fieldName}`, 400, {
      [fieldName]: 'Must be a valid user id',
    });
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new AppError('NOT_FOUND', 'User not found', 404, {
      [fieldName]: userId,
    });
  }

  return user;
}
