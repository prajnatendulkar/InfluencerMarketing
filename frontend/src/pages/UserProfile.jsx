import React, { useState } from 'react';
import InviteMemberModal from '../components/team/InviteMemberModal';
import { User, Building, Bell, Plus } from 'lucide-react';
import { TeamMembers } from '../components/team/TeamMembers';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Avatar } from '../components/common/Avatar';
import { Badge } from '../components/common/Badge';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

export const UserProfile = () => {
  const { user, updateProfile } = useAuth();
  const { success } = useToast();
  const [activeTab, setActiveTab] = useState('brand'); // 'brand' | 'team' | 'notifications'
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [teamKey, setTeamKey] = useState(0);

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [brandName, setBrandName] = useState(user?.brandName || '');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await updateProfile({ name, email, brandName });
    success('Brand profile updated successfully!');
  };

  const tabs = [
    { id: 'brand', label: 'Brand Profile', icon: Building },
    { id: 'team', label: 'Team Members', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-on-surface">User & Brand Settings</h1>
        <p className="text-xs text-on-surface-variant font-mono mt-0.5">
          Manage your enterprise organization, team access control, and API integrations
        </p>
      </div>

      {/* Tabs Switcher */}
      <div className="flex bg-surface-container-high p-1 rounded-2xl border border-outline/20 max-w-2xl">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-xl transition-all ${
                isActive
                  ? 'bg-primary text-primary-on shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Brand Profile Form */}
      {activeTab === 'brand' && (
        <form onSubmit={handleSaveProfile} className="glass-card rounded-2xl p-6 sm:p-8 border border-outline/20 space-y-6 max-w-3xl">
          <div className="flex items-center gap-5 pb-6 border-b border-outline/10">
            <Avatar src={user?.avatar} name={user?.name} size="xl" verified />
            <div>
              <h3 className="font-bold text-lg text-on-surface">{user?.name}</h3>
              <p className="text-xs font-mono text-on-surface-variant">{user?.email}</p>
              <Badge variant="primary" size="sm" className="mt-2">
                {user?.role || 'Brand Manager'}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input label="Brand / Company Name" value={brandName} onChange={(e) => setBrandName(e.target.value)} />
            <Input label="Industry / Category" defaultValue="Enterprise Software & AI" />
          </div>

          <div className="pt-4 border-t border-outline/10 flex justify-end">
            <Button type="submit" variant="primary">
              Save Changes
            </Button>
          </div>
        </form>
      )}

      {/* Tab 2: Team Members */}
        {activeTab === 'team' && (
          <div className="glass-card rounded-2xl p-6 sm:p-8 border border-outline/20 space-y-6 max-w-4xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg text-on-surface">Team Access Management</h3>
                <p className="text-xs text-on-surface-variant font-mono">Manage team seats and permissions</p>
              </div>
              <Button variant="primary" icon={Plus} onClick={() => setShowInviteModal(true)}>
                Invite Member
              </Button>
            </div>

            <TeamMembers key={teamKey} />
            {showInviteModal && (
              <InviteMemberModal
                isOpen={showInviteModal}
                onClose={() => setShowInviteModal(false)}
                onSuccess={() => {
                  setShowInviteModal(false);
                  setTeamKey((k) => k + 1);
                }}
              />
            )}
          </div>
        )}



      {/* Tab 4: Notifications */}
      {activeTab === 'notifications' && (
        <div className="glass-card rounded-2xl p-6 sm:p-8 border border-outline/20 space-y-6 max-w-3xl">
          <h3 className="font-bold text-lg text-on-surface">Notification Preferences</h3>
          <div className="space-y-4 font-mono text-xs">
            <label className="flex items-center justify-between p-3 rounded-xl bg-surface-container-high/60 border border-outline/10 cursor-pointer">
              <span>Email alerts on AI Creator Matching completion</span>
              <input type="checkbox" defaultChecked className="accent-primary w-4 h-4" />
            </label>
            <label className="flex items-center justify-between p-3 rounded-xl bg-surface-container-high/60 border border-outline/10 cursor-pointer">
              <span>Weekly ROI & Campaign Performance digest</span>
              <input type="checkbox" defaultChecked className="accent-primary w-4 h-4" />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
