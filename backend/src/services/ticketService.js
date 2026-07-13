import { AppError } from '../errors/AppError.js';
import { Comment, Ticket } from '../models/index.js';
import { assertValidTransition } from './statusTransition.js';
import { formatComment, formatTicket } from '../utils/formatters.js';
import { isValidObjectId } from '../utils/objectId.js';
import { findUserOrThrow } from '../utils/validateUser.js';

const TICKET_POPULATE = [
  { path: 'assignedTo', select: 'name' },
  { path: 'createdBy', select: 'name' },
];

async function findTicketDocumentOrThrow(ticketId) {
  if (!isValidObjectId(ticketId)) {
    throw new AppError('NOT_FOUND', 'Ticket not found', 404);
  }

  const ticket = await Ticket.findById(ticketId);

  if (!ticket) {
    throw new AppError('NOT_FOUND', 'Ticket not found', 404);
  }

  return ticket;
}

async function populateTicket(ticket) {
  await ticket.populate(TICKET_POPULATE);
  return formatTicket(ticket);
}

export async function createTicket(payload) {
  await findUserOrThrow(payload.createdBy, 'createdBy');

  if (payload.assignedTo) {
    await findUserOrThrow(payload.assignedTo, 'assignedTo');
  }

  const ticket = await Ticket.create({
    title: payload.title,
    description: payload.description,
    priority: payload.priority,
    assignedTo: payload.assignedTo ?? null,
    createdBy: payload.createdBy,
    status: 'open',
  });

  return populateTicket(ticket);
}

export async function listTickets({ q, status } = {}) {
  const filter = {};

  if (status) {
    const statuses = status
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    filter.status = { $in: statuses };
  }

  if (q?.trim()) {
    const keyword = q.trim();
    filter.$or = [
      { title: { $regex: keyword, $options: 'i' } },
      { description: { $regex: keyword, $options: 'i' } },
    ];
  }

  const tickets = await Ticket.find(filter)
    .populate(TICKET_POPULATE)
    .sort({ updatedAt: -1 });

  return tickets.map(formatTicket);
}

export async function getTicketById(ticketId) {
  const ticket = await Ticket.findById(ticketId).populate(TICKET_POPULATE);

  if (!ticket) {
    throw new AppError('NOT_FOUND', 'Ticket not found', 404);
  }

  const comments = await Comment.find({ ticketId: ticket._id })
    .populate({ path: 'createdBy', select: 'name' })
    .sort({ createdAt: 1 });

  return {
    ...formatTicket(ticket),
    comments: comments.map(formatComment),
  };
}

export async function updateTicket(ticketId, payload) {
  const ticket = await findTicketDocumentOrThrow(ticketId);

  if (payload.assignedTo) {
    await findUserOrThrow(payload.assignedTo, 'assignedTo');
  }

  if ('title' in payload) {
    ticket.title = payload.title;
  }
  if ('description' in payload) {
    ticket.description = payload.description;
  }
  if ('priority' in payload) {
    ticket.priority = payload.priority;
  }
  if ('assignedTo' in payload) {
    ticket.assignedTo = payload.assignedTo;
  }

  await ticket.save();
  return populateTicket(ticket);
}

export async function transitionTicketStatus(ticketId, nextStatus) {
  const ticket = await findTicketDocumentOrThrow(ticketId);

  assertValidTransition(ticket.status, nextStatus);

  ticket.status = nextStatus;
  await ticket.save();

  return populateTicket(ticket);
}
