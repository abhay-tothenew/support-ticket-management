export function formatUserRef(user) {
  if (!user) {
    return null;
  }

  return {
    id: user._id.toString(),
    name: user.name,
  };
}

export function formatUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export function formatTicket(ticket) {
  return {
    id: ticket._id.toString(),
    title: ticket.title,
    description: ticket.description,
    priority: ticket.priority,
    status: ticket.status,
    assignedTo: formatUserRef(ticket.assignedTo),
    createdBy: formatUserRef(ticket.createdBy),
    createdAt: ticket.createdAt.toISOString(),
    updatedAt: ticket.updatedAt.toISOString(),
  };
}

export function formatComment(comment) {
  return {
    id: comment._id.toString(),
    message: comment.message,
    createdBy: formatUserRef(comment.createdBy),
    createdAt: comment.createdAt.toISOString(),
  };
}
