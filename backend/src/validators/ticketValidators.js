import { body, param, query } from 'express-validator';

import { PRIORITIES, STATUSES } from '../constants/enums.js';
import { isValidObjectId } from '../utils/objectId.js';

export const ticketIdParamValidator = [
  param('id')
    .custom((value) => isValidObjectId(value))
    .withMessage('Invalid ticket id'),
];

export const listTicketsValidators = [
  query('q').optional().isString().trim(),
  query('status')
    .optional()
    .isString()
    .trim()
    .custom((value) => {
      const statuses = value.split(',').map((item) => item.trim());

      if (statuses.some((status) => !STATUSES.includes(status))) {
        throw new Error(`Status must be one of: ${STATUSES.join(', ')}`);
      }

      return true;
    }),
];

export const createTicketValidators = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 5000 })
    .withMessage('Description must be between 10 and 5000 characters'),
  body('priority')
    .optional()
    .isIn(PRIORITIES)
    .withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}`),
  body('assignedTo')
    .optional({ nullable: true })
    .custom((value) => value === null || isValidObjectId(value))
    .withMessage('assignedTo must be a valid user id or null'),
  body('createdBy')
    .notEmpty()
    .withMessage('createdBy is required')
    .custom(isValidObjectId)
    .withMessage('createdBy must be a valid user id'),
  body('status')
    .not()
    .exists()
    .withMessage('status cannot be set on create'),
];

export const updateTicketValidators = [
  body('status')
    .not()
    .exists()
    .withMessage('status cannot be changed via this endpoint'),
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Description must be between 10 and 5000 characters'),
  body('priority')
    .optional()
    .isIn(PRIORITIES)
    .withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}`),
  body('assignedTo')
    .optional({ nullable: true })
    .custom((value) => value === null || isValidObjectId(value))
    .withMessage('assignedTo must be a valid user id or null'),
  body()
    .custom((value) => Object.keys(value).length > 0)
    .withMessage('At least one field must be provided'),
];

export const transitionStatusValidators = [
  body('status')
    .notEmpty()
    .withMessage('status is required')
    .isIn(STATUSES)
    .withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
];

export const createCommentValidators = [
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 1, max: 2000 })
    .withMessage('Message must be between 1 and 2000 characters'),
  body('createdBy')
    .notEmpty()
    .withMessage('createdBy is required')
    .custom(isValidObjectId)
    .withMessage('createdBy must be a valid user id'),
];
