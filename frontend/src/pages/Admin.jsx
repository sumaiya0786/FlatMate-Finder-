
import { useCallback, useEffect, useState } from 'react';
import { admin } from '../api/endpoints.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loader from '../components/Loader.jsx';
import Pagination from '../components/Pagination.jsx';
import { errorMessage, formatTime } from '../utils.js';

const STAT_LABELS = [
  ['totalUsers', 'Total users', '♙'],
  ['activeUsers', 'Active users', '✓'],
  ['blockedUsers', 'Blocked users', '⊘'],
  ['profiles', 'Profiles', '▣'],
  ['pendingInterests', 'Pending interests', '♡'],
  ['acceptedInterests', 'Accepted interests', '♥'],
  ['rejectedInterests', 'Declined interests', '↘'],
  ['messages', 'Messages', '✉'],
  ['flaggedMessages', 'Flagged messages', '⚑'],
  ['openReports', 'Open reports', '!'],
];

const personLabel = (p) => `${p.name ?? 'No profile'} (${p.email})`;

function useAdminData(fetcher) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      setData(await fetcher());
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [fetcher]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, setData, error, setError, load };
}

function StatsTab() {
  const { data, error, load } = useAdminData(admin.stats);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-[#3F4938]">
          Platform overview
        </h2>
        <p className="mt-1 text-sm text-[#93897D]">
          A snapshot of activity across FlatMate Finder.
        </p>
      </div>

      <ErrorMessage message={error} onRetry={load} />

      {!data && !error && <Loader />}

      {data && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {STAT_LABELS.map(([key, label, icon], index) => (
            <div
              key={key}
              className="group rounded-2xl border border-[#E9E3D6] bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg ${
                    index === 8 || index === 9
                      ? 'bg-[#E85D8F]/10 text-[#D34D7E]'
                      : 'bg-[#8F9F7A]/15 text-[#647451]'
                  }`}
                >
                  {icon}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B1A899]">
                  FMF
                </span>
              </div>

              <p className="mt-5 text-xs font-medium leading-5 text-[#93897D]">
                {label}
              </p>

              <p className="mt-1 text-3xl font-bold tracking-tight text-[#3F4938]">
                {data[key] ?? 0}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ReportsTab() {
  const [status, setStatus] = useState('OPEN');
  const [page, setPage] = useState(0);

  const fetcher = useCallback(
    () => admin.reports(status, page),
    [status, page]
  );

  const { data, error, setError, load } = useAdminData(fetcher);

  const act = async (action) => {
    setError('');

    try {
      await action();
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const statuses = ['OPEN', 'RESOLVED', 'DISMISSED'];

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-[#3F4938]">
          User reports
        </h2>
        <p className="mt-1 text-sm text-[#93897D]">
          Review reported accounts and manage moderation actions.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {statuses.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setStatus(s);
              setPage(0);
            }}
            className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
              status === s
                ? 'border-[#8F9F7A] bg-[#8F9F7A] text-white shadow-sm'
                : 'border-[#E9E3D6] bg-white text-[#746B5F] hover:border-[#8F9F7A]'
            }`}
          >
            {s.charAt(0) + s.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      <ErrorMessage message={error} onRetry={load} />

      {!data && !error && <Loader />}

      {data && data.content.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#DCD5C7] bg-white px-5 py-14 text-center">
          <span className="text-4xl text-[#8F9F7A]">♡</span>
          <h3 className="mt-3 font-bold text-[#3F4938]">
            No {status.toLowerCase()} reports
          </h3>
          <p className="mt-1 text-sm text-[#93897D]">
            There are no reports in this category right now.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {data?.content.map((r) => (
          <div
            key={r.id}
            className="rounded-2xl border border-[#E9E3D6] bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-[#3F4938]">
                    {r.reason}
                  </h3>

                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                      r.status === 'OPEN'
                        ? 'bg-[#E85D8F]/10 text-[#D34D7E]'
                        : r.status === 'RESOLVED'
                          ? 'bg-[#8F9F7A]/15 text-[#647451]'
                          : 'bg-[#F2EFE7] text-[#857B6E]'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>

                <div className="mt-3 space-y-2 text-sm text-[#786F63]">
                  <p>
                    <span className="font-semibold text-[#5B4636]">
                      Reported user:
                    </span>{' '}
                    {personLabel(r.reported)}
                  </p>

                  <p>
                    <span className="font-semibold text-[#5B4636]">
                      Reported by:
                    </span>{' '}
                    {personLabel(r.reporter)}
                  </p>

                  <p className="text-xs text-[#A49A8D]">
                    {formatTime(r.createdAt)}
                  </p>
                </div>

                {r.details && (
                  <div className="mt-4 rounded-xl bg-[#FAF8F1] p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#8F9F7A]">
                      Report details
                    </p>
                    <p className="mt-1 text-sm leading-6 text-[#786F63]">
                      {r.details}
                    </p>
                  </div>
                )}

                {r.reported.status === 'BLOCKED' && (
                  <p className="mt-3 inline-flex rounded-lg bg-[#E85D8F]/10 px-3 py-1.5 text-xs font-semibold text-[#D34D7E]">
                    Reported user is blocked
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {r.status === 'OPEN' && (
                  <>
                    <button
                      type="button"
                      className="rounded-xl bg-[#8F9F7A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#778866]"
                      onClick={() =>
                        act(() => admin.updateReport(r.id, 'RESOLVED'))
                      }
                    >
                      Resolve
                    </button>

                    <button
                      type="button"
                      className="rounded-xl border border-[#E9E3D6] bg-white px-4 py-2 text-xs font-semibold text-[#746B5F] transition hover:bg-[#FAF8F1]"
                      onClick={() =>
                        act(() => admin.updateReport(r.id, 'DISMISSED'))
                      }
                    >
                      Dismiss
                    </button>
                  </>
                )}

                {r.reported.status === 'ACTIVE' && (
                  <button
                    type="button"
                    className="rounded-xl border border-[#E85D8F]/30 bg-[#E85D8F]/5 px-4 py-2 text-xs font-semibold text-[#D34D7E] transition hover:bg-[#E85D8F]/10"
                    onClick={() =>
                      window.confirm('Block this user?') &&
                      act(() =>
                        admin.setBlocked(r.reported.userId, true)
                      )
                    }
                  >
                    Block user
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {data && (
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          onChange={setPage}
        />
      )}
    </div>
  );
}

function UsersTab() {
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);

  const fetcher = useCallback(
    () => admin.users(q, page),
    [q, page]
  );

  const { data, error, setError, load } = useAdminData(fetcher);

  const toggle = async (user) => {
    setError('');

    try {
      await admin.setBlocked(user.id, user.status === 'ACTIVE');
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-[#3F4938]">
          User management
        </h2>
        <p className="mt-1 text-sm text-[#93897D]">
          Search accounts and manage user access.
        </p>
      </div>

      <form
        className="mb-5 flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(0);
          setQ(search);
        }}
      >
        <input
          className="w-full rounded-xl border border-[#E6E0D5] bg-white px-4 py-3 text-sm text-[#5B4636] outline-none transition placeholder:text-[#A69C8F] focus:border-[#8F9F7A] focus:ring-2 focus:ring-[#8F9F7A]/15 sm:max-w-sm"
          placeholder="Search by email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search users by email"
        />

        <button
          type="submit"
          className="rounded-xl bg-[#8F9F7A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#778866]"
        >
          Search users
        </button>
      </form>

      <ErrorMessage message={error} onRetry={load} />

      {!data && !error && <Loader />}

      {data && (
        <div className="overflow-hidden rounded-2xl border border-[#E9E3D6] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E9E3D6] bg-[#FAF8F1] text-[10px] uppercase tracking-wider text-[#93897D]">
                <tr>
                  <th className="px-5 py-4 font-bold">User</th>
                  <th className="px-5 py-4 font-bold">Role</th>
                  <th className="px-5 py-4 font-bold">Status</th>
                  <th className="px-5 py-4 text-right font-bold">Action</th>
                </tr>
              </thead>

              <tbody>
                {data.content.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b border-[#F0EDE5] transition last:border-0 hover:bg-[#FAF8F1]/70"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#5B4636]">
                        {u.name ?? 'No profile yet'}
                      </p>
                      <p className="mt-1 text-xs text-[#9B9184]">
                        {u.email}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-[#F2EFE7] px-2.5 py-1 text-xs font-semibold text-[#746B5F]">
                        {u.role}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide ${
                          u.status === 'BLOCKED'
                            ? 'bg-[#E85D8F]/10 text-[#D34D7E]'
                            : 'bg-[#8F9F7A]/15 text-[#647451]'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      {u.role !== 'ADMIN' && (
                        <button
                          type="button"
                          className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                            u.status === 'ACTIVE'
                              ? 'border border-[#E85D8F]/30 bg-[#E85D8F]/5 text-[#D34D7E] hover:bg-[#E85D8F]/10'
                              : 'border border-[#8F9F7A]/30 bg-[#8F9F7A]/10 text-[#647451] hover:bg-[#8F9F7A]/20'
                          }`}
                          onClick={() => toggle(u)}
                        >
                          {u.status === 'ACTIVE' ? 'Block' : 'Unblock'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data.content.length === 0 && (
            <p className="px-5 py-10 text-center text-sm text-[#93897D]">
              No users found.
            </p>
          )}
        </div>
      )}

      {data && (
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          onChange={setPage}
        />
      )}
    </div>
  );
}

const TABS = [
  ['stats', 'Overview', StatsTab, '▦'],
  ['reports', 'Reports', ReportsTab, '⚑'],
  ['users', 'Users', UsersTab, '♙'],
];

export default function Admin() {
  const [tab, setTab] = useState('stats');

  const Active = TABS.find(([key]) => key === tab)[2];

  return (
    <div className="min-h-screen bg-[#FAF8F1] px-4 py-8 sm:py-10">
      <div className="mx-auto max-w-6xl">

        {/* Admin heading */}
        <div className="mb-8 overflow-hidden rounded-2xl bg-[#536247] p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5">
                <span className="h-2 w-2 rounded-full bg-[#E8B69F]" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/80">
                  FMF Administration
                </span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Admin dashboard<span className="text-[#E8B69F]">.</span>
              </h1>

              <p className="mt-2 max-w-lg text-sm leading-6 text-white/70">
                Manage your platform, review reports and keep the community safe.
              </p>
            </div>

            <div className="hidden h-20 w-20 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-4xl text-[#E8B69F] sm:flex">
              ♙
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div
          className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-[#E9E3D6] bg-white p-2 shadow-sm"
          role="tablist"
          aria-label="Admin sections"
        >
          {TABS.map(([key, label, , icon]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                tab === key
                  ? 'bg-[#8F9F7A] text-white shadow-sm'
                  : 'text-[#746B5F] hover:bg-[#FAF8F1]'
              }`}
            >
              <span>{icon}</span>
              {label}
            </button>
          ))}
        </div>

        {/* Active tab content */}
        <div
          role="tabpanel"
          className="min-h-[300px] rounded-2xl border border-[#E9E3D6] bg-white p-5 shadow-sm sm:p-7"
        >
          <Active />
        </div>

        <p className="mt-6 text-center text-xs text-[#AAA092]">
          FlatMate Finder · Administration
        </p>
      </div>
    </div>
  );
}
