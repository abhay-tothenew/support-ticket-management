import { AppError } from '../errors/AppError.js';
import Comment from '../models/Comment.js';
import Ticket from '../models/Ticket.js';
import { formatComment } from '../utils/formatters.js';
import { isValidObjectId } from '../utils/objectId.js';
import { findUserOrThrow } from '../utils/validateUser.js';

export async function addComment(ticketId, payload) {
  if (!isValidObjectId(ticketId)) {
    throw new AppError('NOT_FOUND', 'Ticket not found', 404);
  }

  const ticket = await Ticket.findById(ticketId);

  if (!ticket) {
    throw new AppError('NOT_FOUND', 'Ticket not found', 404);
  }

  await findUserOrThrow(payload.createdBy, 'createdBy');

  const comment = await Comment.create({
    ticketId: ticket._id,
    message: payload.message,
    createdBy: payload.createdBy,
  });

  await comment.populate({ path: 'createdBy', select: 'name' });

  return formatComment(comment);
}
