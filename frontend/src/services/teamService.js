import api from './api';

// Fetch all members of the current brand (team)
export const getTeamMembers = async () => {
  const res = await api.get('/team');
  return res?.members || res || [];
};

// Invite a new member (payload: { name, email, role })
export const inviteMember = async (payload) => {
  const res = await api.post('/team/invite', payload);
  return res;
};

// Fetch invitation details by token
export const getInvitationDetails = async (token) => {
  const res = await api.get(`/team/invitation/${token}`);
  return res;
};

// Accept invitation payload ({ token, name, password, googleCredential })
export const acceptInvitationPayload = async (payload) => {
  const res = await api.post('/team/accept', payload);
  return res;
};


