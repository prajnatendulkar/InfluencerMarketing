import React, { useEffect, useState } from 'react';
import { Avatar } from '../../components/common/Avatar';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useToast } from '../../contexts/ToastContext';
import { getTeamMembers } from '../../services/teamService';

export const TeamMembers = () => {
  const { success } = useToast();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const data = await getTeamMembers();
      setMembers(data);
    } catch (e) {
      setError(e.message || 'Failed to load team members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <span className="text-on-surface-variant animate-pulse">Loading team members…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-error">
        <p>{error}</p>
        <Button onClick={fetchMembers}>Retry</Button>
      </div>
    );
  }

  if (members.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-on-surface-variant mb-4">No Team Members Yet</p>
        <Button variant="primary" onClick={() => success('Invite modal placeholder')}>Invite Member</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {members.map((m) => (
        <div
          key={m._id}
          className="flex items-center justify-between p-4 rounded-xl bg-surface-container-high/60 border border-outline/10"
        >
          <div className="flex items-center gap-3">
            <Avatar name={m.name} size="sm" />
            <div>
              <p className="font-bold text-on-surface">{m.name}</p>
              <p className="text-[10px] text-on-surface-variant">{m.email}</p>
            </div>
          </div>
          <Badge variant="primary">{m.role}</Badge>
        </div>
      ))}
    </div>
  );
};
