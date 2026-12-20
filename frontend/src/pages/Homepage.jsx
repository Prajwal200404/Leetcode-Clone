import { useEffect, useMemo, useState } from 'react';
import { NavLink } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { Check, ChevronDown, Code2, LogOut, Search, UserRound } from 'lucide-react';
import axiosClient from '../utils/axiosClient';
import { logoutUser } from '../authSlice';
import { getUserErrorMessage } from '../utils/errorMessage';

function Homepage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [loadingProblems, setLoadingProblems] = useState(true);
  const [problemError, setProblemError] = useState(null);
  const [solvedError, setSolvedError] = useState(null);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    difficulty: 'all',
    tag: 'all',
    status: 'all'
  });

  useEffect(() => {
    const fetchProblems = async () => {
      setLoadingProblems(true);
      setProblemError(null);
      try {
        const { data } = await axiosClient.get('/problem/getAllProblem');
        setProblems(data);
      } catch (error) {
        setProblemError(getUserErrorMessage(error, 'problem'));
        console.error('Error fetching problems:', error);
      } finally {
        setLoadingProblems(false);
      }
    };

    const fetchSolvedProblems = async () => {
      setSolvedError(null);
      try {
        const { data } = await axiosClient.get('/problem/problemSolvedByUser');
        setSolvedProblems(data);
      } catch (error) {
        setSolvedError(getUserErrorMessage(error, 'default'));
        console.error('Error fetching solved problems:', error);
      }
    };

    fetchProblems();
    if (user) fetchSolvedProblems();
    else setSolvedProblems([]);
  }, [user]);

  const solvedIds = useMemo(() => new Set(solvedProblems.map((problem) => problem._id)), [solvedProblems]);

  const filteredProblems = problems.filter((problem) => {
    const difficultyMatch = filters.difficulty === 'all' || problem.difficulty?.toLowerCase() === filters.difficulty;
    const tagMatch = filters.tag === 'all' || problem.tags?.toLowerCase() === filters.tag;
    const statusMatch = filters.status === 'all' || solvedIds.has(problem._id);
    const searchMatch = `${problem.title} ${problem.tags}`.toLowerCase().includes(search.trim().toLowerCase());
    return difficultyMatch && tagMatch && statusMatch && searchMatch;
  });

  const handleLogout = () => {
    dispatch(logoutUser());
    setSolvedProblems([]);
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-zinc-100">
      <header className="border-b border-white/10 bg-[#222222]">
        <nav className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <NavLink to="/" className="flex items-center gap-3 text-lg font-semibold tracking-tight text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ffa116] text-[#1a1a1a]">
              <Code2 size={20} strokeWidth={2.5} />
            </span>
            <span>Leet<span className="text-[#ffa116]">Code</span></span>
          </NavLink>

          <div className="dropdown dropdown-end">
            <button
              type="button"
              tabIndex={0}
              aria-label="Open profile menu"
              className="flex items-center gap-3 rounded-full border border-transparent py-1 pl-1 pr-3 transition hover:border-white/10 hover:bg-white/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ffa116]"
            >
              <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-[#ffa116]/40 bg-gradient-to-br from-[#4a4031] to-[#29251f] text-[#ffc86a] shadow-inner">
                <UserRound size={20} aria-hidden="true" />
              </span>
              <span className="hidden max-w-36 truncate text-sm font-medium text-zinc-200 sm:block">{user?.firstName}</span>
              <ChevronDown size={15} className="text-zinc-500" aria-hidden="true" />
            </button>
            <ul tabIndex={0} className="menu dropdown-content z-20 mt-3 w-56 rounded-2xl border border-white/10 bg-[#282828] p-2 text-zinc-200 shadow-xl">
              <li className="pointer-events-none mb-1 border-b border-white/10 px-3 py-2">
                <span className="block truncate text-xs text-zinc-400">{user?.emailId}</span>
              </li>
              {user?.role === 'admin' && <li><NavLink to="/admin" className="rounded-lg">Admin dashboard</NavLink></li>}
              <li>
                <button onClick={handleLogout} className="rounded-lg text-zinc-300 hover:bg-white/5 hover:text-white">
                  <LogOut size={16} /> Sign out
                </button>
              </li>
            </ul>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-12 pt-9 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-[#ffa116]">PROBLEM SET</p>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Practice problems</h1>
            <p className="mt-2 text-sm text-zinc-400">Choose a challenge and keep building your problem-solving skills.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:min-w-64">
            <div className="rounded-2xl border border-white/10 bg-[#222222] px-4 py-3">
              <p className="text-xs text-zinc-500">Problems</p>
              <p className="mt-1 text-xl font-semibold text-white">{problems.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#222222] px-4 py-3">
              <p className="text-xs text-zinc-500">Solved</p>
              <p className="mt-1 text-xl font-semibold text-emerald-400">{solvedProblems.length}</p>
            </div>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#222222] shadow-2xl shadow-black/10">
          <div className="flex flex-col gap-3 border-b border-white/10 p-4 lg:flex-row lg:items-center lg:justify-between">
            <label className="relative block w-full lg:max-w-sm">
              <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search problems or topics"
                className="h-11 w-full rounded-xl border border-white/10 bg-[#1a1a1a] pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-[#ffa116]/70"
              />
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <select
                aria-label="Filter by status"
                className="h-11 rounded-xl border border-white/10 bg-[#1a1a1a] px-3 text-sm text-zinc-300 outline-none focus:border-[#ffa116]/70"
                value={filters.status}
                onChange={(event) => setFilters({ ...filters, status: event.target.value })}
              >
                <option value="all">All status</option>
                <option value="solved">Solved</option>
              </select>
              <select
                aria-label="Filter by difficulty"
                className="h-11 rounded-xl border border-white/10 bg-[#1a1a1a] px-3 text-sm text-zinc-300 outline-none focus:border-[#ffa116]/70"
                value={filters.difficulty}
                onChange={(event) => setFilters({ ...filters, difficulty: event.target.value })}
              >
                <option value="all">All difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
              <select
                aria-label="Filter by topic"
                className="h-11 rounded-xl border border-white/10 bg-[#1a1a1a] px-3 text-sm text-zinc-300 outline-none focus:border-[#ffa116]/70"
                value={filters.tag}
                onChange={(event) => setFilters({ ...filters, tag: event.target.value })}
              >
                <option value="all">All topics</option>
                <option value="array">Array</option>
                <option value="linkedlist">Linked List</option>
                <option value="graph">Graph</option>
                <option value="dp">DP</option>
              </select>
            </div>
          </div>

          <div className="hidden grid-cols-[minmax(0,1fr)_140px_160px] gap-4 bg-white/[0.025] px-6 py-3 text-xs font-medium uppercase tracking-wide text-zinc-500 sm:grid">
            <span>Title</span>
            <span>Difficulty</span>
            <span>Topic</span>
          </div>

          <div className="divide-y divide-white/[0.07]">
            {problemError ? (
              <div role="alert" className="px-6 py-12 text-center text-sm text-zinc-400">{problemError}</div>
            ) : loadingProblems ? (
              <div className="flex items-center justify-center gap-3 px-6 py-16 text-sm text-zinc-400">
                <span className="loading loading-spinner loading-sm text-[#ffa116]" /> Loading problems…
              </div>
            ) : filteredProblems.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <p className="font-medium text-zinc-200">No problems found</p>
                <p className="mt-1 text-sm text-zinc-500">Try changing your search or filters.</p>
              </div>
            ) : filteredProblems.map((problem, index) => {
              const isSolved = solvedIds.has(problem._id);
              return (
                <NavLink
                  key={problem._id}
                  to={`/problem/${problem._id}`}
                  className="grid grid-cols-1 gap-2 px-4 py-4 transition hover:bg-white/[0.035] sm:grid-cols-[minmax(0,1fr)_140px_160px] sm:items-center sm:gap-4 sm:px-6"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${isSolved ? 'bg-emerald-400/10 text-emerald-400' : 'text-zinc-600'}`}>
                      {isSolved ? <Check size={15} strokeWidth={2.5} /> : <span className="text-xs">{index + 1}</span>}
                    </span>
                    <span className="truncate font-medium text-zinc-200 transition hover:text-[#ffbd59]">{problem.title}</span>
                  </span>
                  <span className="pl-9 sm:pl-0">
                    <span className={`text-sm font-medium ${getDifficultyColor(problem.difficulty)}`}>{problem.difficulty}</span>
                  </span>
                  <span className="pl-9 sm:pl-0">
                    <span className="inline-flex rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-zinc-400">{problem.tags}</span>
                  </span>
                </NavLink>
              );
            })}
          </div>
          {solvedError && <p role="status" className="border-t border-white/10 px-5 py-2 text-xs text-zinc-500">{solvedError}</p>}
          <div className="border-t border-white/10 px-5 py-3 text-xs text-zinc-500">
            Showing {filteredProblems.length} of {problems.length} problems
          </div>
        </section>
      </main>
    </div>
  );
}

const getDifficultyColor = (difficulty = '') => {
  switch (difficulty.toLowerCase()) {
    case 'easy': return 'text-emerald-400';
    case 'medium': return 'text-amber-300';
    case 'hard': return 'text-rose-400';
    default: return 'text-zinc-400';
  }
};

export default Homepage;
