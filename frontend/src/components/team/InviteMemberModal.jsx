import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { useToast } from '../../contexts/ToastContext';
import { inviteMember } from '../../services/teamService';

// Role options – should match backend enum values
const ROLE_OPTIONS = [
  { label: 'Admin', value: 'admin' },
  { label: 'Manager', value: 'manager' },
  { label: 'Analyst', value: 'analyst' },
  { label: 'Viewer', value: 'viewer' },
];

export const InviteMemberModal = ({ isOpen, onClose, onSuccess }) => {
  const { success, error } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('viewer');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await inviteMember({ name, email, role });
      success('Invitation sent successfully');
      // Reset fields
      setName('');
      setEmail('');
      setRole('viewer');
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('[InviteMemberModal] Invitation submission error:', err);
      const msg =
        typeof err === 'string'
          ? err
          : err?.message || err?.error || err?.response?.data?.message || 'Failed to send invitation';
      error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Invite Team Member"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Sending…' : 'Send Invite'}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Select
          label="Role"
          options={ROLE_OPTIONS}
          value={role}
          onChange={(e) => setRole(e.target.value)}
        />
      </form>
    </Modal>
  );
};

export default InviteMemberModal;
