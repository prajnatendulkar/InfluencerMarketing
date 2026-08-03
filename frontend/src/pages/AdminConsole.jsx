import React, { useState, useEffect } from 'react';
import { ShieldCheck, Users, Activity, Cpu, Database, RefreshCw } from 'lucide-react';
import { MetricCard } from '../components/common/MetricCard';
import { DataTable } from '../components/tables/DataTable';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { analyticsService } from '../services/analyticsService';
import { useToast } from '../contexts/ToastContext';

export const AdminConsole = () => {
  const { success } = useToast();
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const data = await analyticsService.getAdminStats();
      setUsers(data.users);
      setLogs(data.logs);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const userColumns = [
    {
      header: 'User Name / Email',
      accessor: 'name',
      cell: (row) => (
        <div className="flex flex-col">
          <span className="font-bold text-on-surface">{row.name}</span>
          <span className="text-[10px] font-mono text-on-surface-variant">{row.email}</span>
        </div>
      ),
    },
    {
      header: 'System Role',
      accessor: 'role',
      cell: (row) => <Badge variant={row.role.includes('Admin') ? 'tertiary' : 'primary'} size="sm">{row.role}</Badge>,
    },
    {
      header: 'Account Status',
      accessor: 'status',
      cell: (row) => <Badge variant={row.status === 'Active' ? 'tertiary' : 'neutral'} size="sm">{row.status}</Badge>,
    },
    {
      header: 'Last Active',
      accessor: 'lastActive',
      cell: (row) => <span className="font-mono text-xs text-on-surface-variant">{row.lastActive}</span>,
    },
    {
      header: 'Action',
      cell: (row) => (
        <Button variant="ghost" size="sm" onClick={() => success(`Modified user permissions for ${row.name}`)}>
          Edit Access
        </Button>
      ),
    },
  ];

  const logColumns = [
    { header: 'Action', accessor: 'action', cell: (r) => <span className="font-mono font-bold text-secondary">{r.action}</span> },
    { header: 'User', accessor: 'user' },
    { header: 'Event Details', accessor: 'details' },
    { header: 'Time', accessor: 'time', cell: (r) => <span className="font-mono text-xs text-on-surface-variant">{r.time}</span> },
    { header: 'IP Address', accessor: 'ip', cell: (r) => <span className="font-mono text-xs text-primary">{r.ip}</span> },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-tertiary uppercase font-semibold">System Administration</span>
            <ShieldCheck className="w-4 h-4 text-tertiary" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-on-surface mt-1">
            InfluxAI Admin Console
          </h1>
          <p className="text-xs text-on-surface-variant font-mono mt-0.5">
            System health indicators, audit logs, and global user management
          </p>
        </div>

        <Button variant="outline" icon={RefreshCw} onClick={() => success('System health metrics refreshed')}>
          Refresh Health Status
        </Button>
      </div>

      {/* System Health Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="CPU Cluster Load"
          value="14.2%"
          growth="Optimal"
          icon={Cpu}
        />
        <MetricCard
          title="API Response Time"
          value="42 ms"
          growth="Fast"
          icon={Activity}
        />
        <MetricCard
          title="MongoDB Pool Connections"
          value="38 / 100"
          growth="Healthy"
          icon={Database}
        />
        <MetricCard
          title="Total Platform Users"
          value={users.length.toString()}
          growth="+5 this week"
          icon={Users}
        />
      </div>

      {/* User Management Section */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-on-surface">Registered User Directory</h3>
        <DataTable columns={userColumns} data={users} isLoading={isLoading} searchPlaceholder="Search users by name or email..." />
      </div>

      {/* System Audit Logs Section */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-on-surface">Real-Time Security Audit Logs</h3>
        <DataTable columns={logColumns} data={logs} isLoading={isLoading} searchPlaceholder="Filter security logs..." />
      </div>
    </div>
  );
};
