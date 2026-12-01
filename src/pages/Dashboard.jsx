import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building2,
  CircleDollarSign,
  ArrowRight,
  TrendingUp,
  Percent
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import StatCard from '../components/common/StatCard';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { admissionService } from '../services/admissionService';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await admissionService.getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load dashboard stats', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-3 border-[#3978D6] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const formatCurrency = (val) => {
    return '₹' + Number(val || 0).toLocaleString('en-IN');
  };

  const chartData = stats.branchStats.map((b) => ({
    name: b.code,
    fullName: b.name,
    Occupied: b.occupied,
    Available: b.available,
    Capacity: b.capacity
  }));

  const branchBarColors = {
    CSE: '#3978D6',
    ECE: '#0369A1',
    Civil: '#D28A32',
    AI: '#6B21A8'
  };

  return (
    <div className="space-y-6">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Applications"
          value={stats.totalApplications}
          subtitle={`${stats.totalPending} pending processing`}
          icon={Users}
          badgeText="Active"
          badgeVariant="primary"
        />
        <StatCard
          title="Admitted Students"
          value={stats.totalAdmitted}
          subtitle={`Out of ${stats.totalCapacity} total capacity`}
          icon={GraduationCap}
          badgeText={`${Math.round((stats.totalAdmitted / stats.totalCapacity) * 100)}% Occupied`}
          badgeVariant="success"
          progress={Math.round((stats.totalAdmitted / stats.totalCapacity) * 100)}
        />
        <StatCard
          title="Available Seats"
          value={stats.totalAvailable}
          subtitle="Remaining across 4 branches"
          icon={CheckCircle2}
          badgeText={stats.totalAvailable === 0 ? 'Full' : 'Open'}
          badgeVariant={stats.totalAvailable === 0 ? 'danger' : 'primary'}
        />
        <StatCard
          title="Waiting List"
          value={stats.totalWaiting}
          subtitle="PriorityQueue queued candidates"
          icon={Clock}
          badgeText={stats.totalWaiting > 0 ? `${stats.totalWaiting} Queued` : 'None'}
          badgeVariant={stats.totalWaiting > 0 ? 'warning' : 'success'}
        />
      </div>

      {/* Financial Health Banner (Edumerge Fee Management Inspiration) */}
      <Card
        title="Tuition Fee Collection Overview"
        subtitle="Aggregated from student admission records across all branches"
        action={
          <Button
            variant="outline"
            size="sm"
            icon={CircleDollarSign}
            onClick={() => navigate('/fees')}
          >
            Open Fee Ledger
          </Button>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
          <div className="p-4 bg-[#F8FAFD] rounded-lg border border-[#E5EAF1]">
            <p className="text-xs text-[#64748B] font-medium uppercase tracking-wider">
              Total Billed
            </p>
            <p className="text-xl font-bold text-[#243B64] mt-1">
              {formatCurrency(stats.financials.totalFeesFixed)}
            </p>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              Fixed branch quota total
            </p>
          </div>

          <div className="p-4 bg-[#EAF7F0] rounded-lg border border-[#C6ECD7]">
            <p className="text-xs text-[#1E7E53] font-medium uppercase tracking-wider">
              Total Collected
            </p>
            <p className="text-xl font-bold text-[#1E7E53] mt-1">
              {formatCurrency(stats.financials.totalFeesCollected)}
            </p>
            <p className="text-[11px] text-[#1E7E53] mt-0.5">
              Verified fee deposits
            </p>
          </div>

          <div className="p-4 bg-[#FEF6EB] rounded-lg border border-[#FDE3BE]">
            <p className="text-xs text-[#B46B18] font-medium uppercase tracking-wider">
              Outstanding Balance
            </p>
            <p className="text-xl font-bold text-[#B46B18] mt-1">
              {formatCurrency(stats.financials.totalFeesPending)}
            </p>
            <p className="text-[11px] text-[#B46B18] mt-0.5">
              Pending collections
            </p>
          </div>

          <div className="p-4 bg-[#EAF2FF] rounded-lg border border-[#D4E4FC] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#3978D6] uppercase tracking-wider">
                Collection Ratio
              </span>
              <span className="text-lg font-bold text-[#3978D6]">
                {stats.financials.collectionRate}%
              </span>
            </div>
            <div className="w-full bg-[#D4E4FC] rounded-full h-2 mt-3 overflow-hidden">
              <div
                className="bg-[#3978D6] h-2 rounded-full transition-all duration-500"
                style={{ width: `${stats.financials.collectionRate}%` }}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Branch Capacity & Seat Utilization Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card
            title="Branch Seat Allocation (30 Seats per Branch)"
            subtitle="Current seat occupancy vs available capacity"
            action={
              <Button
                variant="ghost"
                size="sm"
                icon={ArrowRight}
                iconPosition="right"
                onClick={() => navigate('/branches')}
              >
                Manage Branches
              </Button>
            }
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  barSize={32}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF1" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={{ stroke: '#E5EAF1' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={{ stroke: '#E5EAF1' }}
                    tickLine={false}
                    domain={[0, 30]}
                    ticks={[0, 10, 20, 30]}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '8px',
                      border: '1px solid #E5EAF1',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="Occupied" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry) => (
                      <Cell key={`cell-${entry.name}`} fill={branchBarColors[entry.name] || '#3978D6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Branch Quick Cards */}
        <div className="space-y-3">
          {stats.branchStats.map((branch) => {
            const isFull = branch.occupied >= branch.capacity;
            return (
              <div
                key={branch.code}
                className="bg-white border border-[#E5EAF1] rounded-lg p-4 shadow-xs hover:border-[#CBD5E1] transition-all"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-sm text-[#243B64]">
                      {branch.code}
                    </span>
                    <span className="text-xs text-[#64748B] ml-2">
                      {branch.name.split(' ')[0]}
                    </span>
                  </div>
                  <Badge variant={isFull ? 'danger' : 'admitted'} size="sm">
                    {isFull ? 'Capacity Reached' : `${branch.available} Seats Open`}
                  </Badge>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-[#64748B]">
                  <span>Occupancy: {branch.occupied} / {branch.capacity}</span>
                  <span className="font-semibold text-[#243B64]">{branch.utilizationRate}%</span>
                </div>

                <div className="w-full bg-[#F1F5F9] rounded-full h-1.5 mt-1.5 overflow-hidden">
                  <div
                    className={`h-1.5 rounded-full ${isFull ? 'bg-[#D9534F]' : 'bg-[#3978D6]'}`}
                    style={{ width: `${branch.utilizationRate}%` }}
                  />
                </div>

                {branch.waitingCount > 0 && (
                  <div className="mt-2 text-[11px] text-[#B46B18] font-medium flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{branch.waitingCount} in waiting queue</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Admissions Table */}
      <Card
        title="Recent Confirmed Admissions"
        subtitle="Latest admitted student records across all engineering departments"
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/students')}
          >
            View All Records
          </Button>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFBFD] border-b border-[#E5EAF1] text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                <th className="px-4 py-2.5">Student ID</th>
                <th className="px-4 py-2.5">Candidate Name</th>
                <th className="px-4 py-2.5">Branch</th>
                <th className="px-4 py-2.5">Priority</th>
                <th className="px-4 py-2.5">Admission Date</th>
                <th className="px-4 py-2.5 text-right">Fee Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF1] text-xs">
              {stats.recentAdmissions.map((adm) => (
                <tr key={adm.studentId} className="hover:bg-[#F8FAFD]">
                  <td className="px-4 py-3 font-semibold text-[#3978D6]">
                    {adm.studentId}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#243B64]">
                    {adm.name}
                  </td>
                  <td className="px-4 py-3 text-[#64748B]">
                    {adm.branch}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={adm.priority} size="sm">
                      {adm.priority}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-[#64748B]">
                    {adm.admissionDate}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Badge
                      variant={adm.pendingAmount <= 0 ? 'paid' : adm.feesPaid > 0 ? 'partial' : 'unpaid'}
                      size="sm"
                    >
                      {adm.pendingAmount <= 0
                        ? 'Paid'
                        : `Pending ${formatCurrency(adm.pendingAmount)}`}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
