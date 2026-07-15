import User from '../src/models/User.js';
import Ticket from '../src/models/Ticket.js';

export async function seedUserAndTicket(status) {
  const user = await User.create({
    name: 'Test Agent',
    email: `agent-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`,
    role: 'agent',
  });

  const ticket = await Ticket.create({
    title: 'Test ticket',
    description: 'Ticket for state machine integration test',
    priority: 'medium',
    status,
    createdBy: user._id,
  });

  return { user, ticket };
}
