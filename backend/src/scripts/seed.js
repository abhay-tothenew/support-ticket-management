import 'dotenv/config';
import mongoose from 'mongoose';

import { connectDB } from '../config/db.js';
import { Comment, Ticket, User } from '../models/index.js';

const users = [
  {
    name: 'Alice Agent',
    email: 'alice@example.com',
    role: 'agent',
  },
  {
    name: 'Bob Lead',
    email: 'bob@example.com',
    role: 'lead',
  },
  {
    name: 'Carol Admin',
    email: 'carol@example.com',
    role: 'admin',
  },
];

async function seed() {
  await connectDB();

  await Comment.deleteMany({});
  await Ticket.deleteMany({});
  await User.deleteMany({});

  const createdUsers = await User.insertMany(users);
  const [alice, bob, carol] = createdUsers;

  const tickets = await Ticket.insertMany([
    {
      title: 'Login page broken',
      description:
        'Users cannot sign in after the latest deployment. Error appears on submit.',
      priority: 'high',
      status: 'open',
      assignedTo: alice._id,
      createdBy: bob._id,
    },
    {
      title: 'Email notifications delayed',
      description:
        'Ticket update emails are arriving more than 30 minutes late for several agents.',
      priority: 'medium',
      status: 'in_progress',
      assignedTo: alice._id,
      createdBy: carol._id,
    },
    {
      title: 'Database backup failing',
      description:
        'Nightly backup job fails with timeout errors on the primary replica set member.',
      priority: 'critical',
      status: 'resolved',
      assignedTo: null,
      createdBy: bob._id,
    },
    {
      title: 'UI typo on dashboard',
      description:
        'The dashboard header shows "Supprt Tickets" instead of "Support Tickets".',
      priority: 'low',
      status: 'closed',
      assignedTo: alice._id,
      createdBy: carol._id,
    },
    {
      title: 'API timeout on reports',
      description:
        'Monthly report endpoint times out for accounts with more than 10,000 tickets.',
      priority: 'high',
      status: 'cancelled',
      assignedTo: bob._id,
      createdBy: alice._id,
    },
  ]);

  const [loginTicket, emailTicket, backupTicket] = tickets;

  await Comment.insertMany([
    {
      ticketId: loginTicket._id,
      message: 'Investigating now — checking auth service logs.',
      createdBy: alice._id,
    },
    {
      ticketId: emailTicket._id,
      message: 'Root cause identified in the notification queue worker.',
      createdBy: alice._id,
    },
    {
      ticketId: backupTicket._id,
      message: 'Scheduled maintenance window applied; monitoring next run.',
      createdBy: bob._id,
    },
  ]);

  const [userCount, ticketCount, commentCount] = await Promise.all([
    User.countDocuments(),
    Ticket.countDocuments(),
    Comment.countDocuments(),
  ]);

  console.log('Seed completed successfully');
  console.log(`  users:    ${userCount}`);
  console.log(`  tickets:  ${ticketCount}`);
  console.log(`  comments: ${commentCount}`);
}

seed()
  .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error('Seed failed:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  });
