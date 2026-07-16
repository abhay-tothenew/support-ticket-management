import { PRIORITIES } from '../constants/enums.js';

export function validateTicketFields(values) {
  const errors = {};

  const title = values.title.trim();
  const description = values.description.trim();

  if (!title) {
    errors.title = 'Title is required';
  } else if (title.length < 3) {
    errors.title = 'Title must be at least 3 characters';
  } else if (title.length > 200) {
    errors.title = 'Title must be at most 200 characters';
  }

  if (!description) {
    errors.description = 'Description is required';
  } else if (description.length < 10) {
    errors.description = 'Description must be at least 10 characters';
  } else if (description.length > 5000) {
    errors.description = 'Description must be at most 5000 characters';
  }

  if (!PRIORITIES.includes(values.priority)) {
    errors.priority = 'Priority is required';
  }

  return errors;
}
