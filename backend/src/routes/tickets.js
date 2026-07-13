import { Router } from 'express';

import { asyncHandler } from '../middleware/asyncHandler.js';
import { handleValidationErrors } from '../middleware/validate.js';
import * as commentService from '../services/commentService.js';
import * as ticketService from '../services/ticketService.js';
import {
  createCommentValidators,
  createTicketValidators,
  listTicketsValidators,
  ticketIdParamValidator,
  transitionStatusValidators,
  updateTicketValidators,
} from '../validators/ticketValidators.js';

const router = Router();

router.get(
  '/',
  listTicketsValidators,
  handleValidationErrors,
  asyncHandler(async (req, res) => {
    const tickets = await ticketService.listTickets({
      q: req.query.q,
      status: req.query.status,
    });
    res.json({ data: tickets });
  })
);

router.post(
  '/',
  createTicketValidators,
  handleValidationErrors,
  asyncHandler(async (req, res) => {
    const ticket = await ticketService.createTicket(req.body);
    res.status(201).json({ data: ticket });
  })
);

router.get(
  '/:id',
  ticketIdParamValidator,
  handleValidationErrors,
  asyncHandler(async (req, res) => {
    const ticket = await ticketService.getTicketById(req.params.id);
    res.json({ data: ticket });
  })
);

router.patch(
  '/:id',
  ticketIdParamValidator,
  updateTicketValidators,
  handleValidationErrors,
  asyncHandler(async (req, res) => {
    const ticket = await ticketService.updateTicket(req.params.id, req.body);
    res.json({ data: ticket });
  })
);

router.patch(
  '/:id/status',
  ticketIdParamValidator,
  transitionStatusValidators,
  handleValidationErrors,
  asyncHandler(async (req, res) => {
    const ticket = await ticketService.transitionTicketStatus(
      req.params.id,
      req.body.status
    );
    res.json({ data: ticket });
  })
);

router.post(
  '/:id/comments',
  ticketIdParamValidator,
  createCommentValidators,
  handleValidationErrors,
  asyncHandler(async (req, res) => {
    const comment = await commentService.addComment(req.params.id, req.body);
    res.status(201).json({ data: comment });
  })
);

export default router;
