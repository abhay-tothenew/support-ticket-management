import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';

import app from '../src/app.js';
import Ticket from '../src/models/Ticket.js';
import { seedUserAndTicket } from './helpers.js';

const TRANSITION_CASES = [
  ['TC-SM-01', 'open', 'in_progress', 200],
  ['TC-SM-02', 'in_progress', 'resolved', 200],
  ['TC-SM-03', 'resolved', 'closed', 200],
  ['TC-SM-04', 'open', 'cancelled', 200],
  ['TC-SM-05', 'in_progress', 'cancelled', 200],
  ['TC-SM-06', 'open', 'resolved', 400],
  ['TC-SM-07', 'open', 'closed', 400],
  ['TC-SM-08', 'in_progress', 'open', 400],
  ['TC-SM-09', 'resolved', 'in_progress', 400],
  ['TC-SM-10', 'closed', 'open', 400],
  ['TC-SM-11', 'cancelled', 'open', 400],
];

let mongoServer;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
}, 120000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
}, 30000);

beforeEach(async () => {
  await mongoose.connection.dropDatabase();
});

describe('State machine integration tests', () => {
  it.each(TRANSITION_CASES)(
    '%s: %s -> %s expects %i',
    async (_caseId, fromStatus, toStatus, expectedStatus) => {
      const { ticket } = await seedUserAndTicket(fromStatus);

      const response = await request(app)
        .patch(`/api/tickets/${ticket._id}/status`)
        .send({ status: toStatus });

      expect(response.status).toBe(expectedStatus);

      const dbTicket = await Ticket.findById(ticket._id);

      if (expectedStatus === 200) {
        expect(response.body.data.status).toBe(toStatus);
        expect(dbTicket.status).toBe(toStatus);
        return;
      }

      expect(response.body.error.code).toBe('INVALID_STATUS_TRANSITION');
      expect(dbTicket.status).toBe(fromStatus);
    }
  );
});
