import { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { NavLink, useParams } from 'react-router';
import { Activity, CheckCircle2, CircleX, Code2, Cpu, Terminal } from 'lucide-react';
import axiosClient from "../utils/axiosClient"
import SubmissionHistory from "../components/SubmissionHistory"
import ChatAi from '../components/ChatAi';
import Editorial from '../components/Editorial';
import { getUserErrorMessage } from '../utils/errorMessage';
import { sortSubmissionsNewestFirst } from '../utils/submissionSort';

const langMap = {
        cpp: 'C++',
        java: 'Java',
        javascript: 'JavaScript'
};


const ProblemPage = () => {
  const [problem, setProblem] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [problemError, setProblemError] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);
  const [activeLeftTab, setActiveLeftTab] = useState('description');
  const [activeRightTab, setActiveRightTab] = useState('code');
  const editorRef = useRef(null);
  const { problemId } = useParams();
  const draftKey = `problem-draft:${problemId}:${selectedLanguage}`;

 useEffect(() => {
    const fetchProblem = async () => {
      setLoading(true);
      setProblemError(null);
      try {
        
        const response = await axiosClient.get(`/problem/problemById/${problemId}`);
       
        
        setProblem(response.data);
        setLoading(false);
        
      } catch (error) {
        console.error('Error fetching problem:', error);
        setProblemError(getUserErrorMessage(error, 'problem'));
        setLoading(false);
      }
    };

    fetchProblem();
  }, [problemId]);

  useEffect(() => {
    const fetchLatestSubmission = async () => {
      try {
        const { data } = await axiosClient.get(`/problem/submittedProblem/${problemId}`);
        if (!Array.isArray(data) || data.length === 0) return;

        const latestSubmission = sortSubmissionsNewestFirst(data)[0];
        const isEvaluationFailure = latestSubmission.status === 'error'
          && latestSubmission.errorMessage === 'We couldn’t evaluate your solution. Please try again.';
        setSubmitResult({
          accepted: latestSubmission.status === 'accepted',
          pending: latestSubmission.status === 'pending',
          status: latestSubmission.status === 'error' && !isEvaluationFailure ? 'wrong' : latestSubmission.status,
          passedTestCases: latestSubmission.testCasesPassed,
          totalTestCases: latestSubmission.testCasesTotal,
          runtime: latestSubmission.runtime,
          memory: latestSubmission.memory,
          errorMessage: latestSubmission.errorMessage,
          submissionId: latestSubmission._id
        });
      } catch (error) {
        console.error('Error fetching latest submission:', error);
      }
    };

    fetchLatestSubmission();
  }, [problemId]);

  // Update code when language changes
  useEffect(() => {
    if (problem) {
      const startCode = problem.startCode.find(sc => sc.language === langMap[selectedLanguage]);
      const savedCode = window.localStorage.getItem(draftKey);
      setCode(savedCode ?? startCode?.initialCode ?? '');
    }
  }, [draftKey, selectedLanguage, problem]);

  const handleEditorChange = (value) => {
    const updatedCode = value || '';
    setCode(updatedCode);
    window.localStorage.setItem(draftKey, updatedCode);
  };

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor;
  };

  const handleLanguageChange = (language) => {
    setSelectedLanguage(language);
  };

  const handleRun = async () => {
    setLoading(true);
    setRunResult(null);
    
    try {
      const response = await axiosClient.post(`/submission/run/${problemId}`, {
        code,
        language: selectedLanguage
      });

      setRunResult(response.data);
      setLoading(false);
      setActiveRightTab('testcase');
      
    } catch (error) {
      console.error('Error running code:', error);
      setRunResult({
        success: false,
        error: getUserErrorMessage(error, 'run'),
        testCases: []
      });
      setLoading(false);
      setActiveRightTab('testcase');
    }
  };

  const handleSubmitCode = async () => {
    setLoading(true);
    setSubmitResult(null);
    setSubmitError(null);
    
    try {
        const response = await axiosClient.post(`/submission/submit/${problemId}`, {
        code:code,
        language: selectedLanguage
      });

       setSubmitResult(response.data);
       setHistoryRefreshKey((key) => key + 1);
       setLoading(false);
       setActiveRightTab('result');
      
    } catch (error) {
      console.error('Error submitting code:', error);
      const savedSubmissionId = error.response?.data?.submissionId;
      if (savedSubmissionId) {
        setSubmitResult({
          accepted: false,
          status: 'error',
          passedTestCases: 0,
          totalTestCases: 0,
          runtime: 0,
          memory: 0,
          submissionId: savedSubmissionId,
          errorMessage: getUserErrorMessage(error, 'submit')
        });
        setHistoryRefreshKey((key) => key + 1);
        setSubmitError(null);
      } else {
        setSubmitError(getUserErrorMessage(error, 'submit'));
        setSubmitResult(null);
      }
      setLoading(false);
      setActiveRightTab('result');
    }
  };

  const getLanguageForMonaco = (lang) => {
    switch (lang) {
      case 'javascript': return 'javascript';
      case 'java': return 'java';
      case 'cpp': return 'cpp';
      default: return 'javascript';
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'text-green-500';
      case 'medium': return 'text-yellow-500';
      case 'hard': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  if (loading && !problem) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  return (
    <div className="flex h-screen min-h-[540px] flex-col overflow-hidden bg-[#1a1a1a] text-zinc-100 lg:flex-row">
      {/* Left Panel */}
      <div className="flex min-h-0 flex-1 flex-col border-b border-white/10 lg:w-1/2 lg:border-b-0 lg:border-r">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-white/10 bg-[#222222] px-4">
          <NavLink to="/" className="flex items-center gap-2 text-sm font-semibold text-zinc-200 transition hover:text-[#ffbd59]">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ffa116] text-[#1a1a1a]">
              <Code2 size={16} />
            </span>
            LeetCode
          </NavLink>
          <span className="max-w-[60%] truncate text-xs text-zinc-500">{problem?.title || 'Coding workspace'}</span>
        </div>
        {/* Left Tabs */}
        <div className="tabs tabs-bordered shrink-0 overflow-x-auto bg-[#222222] px-2 sm:px-4">
          <button 
            className={`tab ${activeLeftTab === 'description' ? 'tab-active' : ''}`}
            onClick={() => setActiveLeftTab('description')}
          >
            Description
          </button>
          <button 
            className={`tab ${activeLeftTab === 'editorial' ? 'tab-active' : ''}`}
            onClick={() => setActiveLeftTab('editorial')}
          >
            Editorial
          </button>
          <button 
            className={`tab ${activeLeftTab === 'solutions' ? 'tab-active' : ''}`}
            onClick={() => setActiveLeftTab('solutions')}
          >
            Solutions
          </button>
          <button 
            className={`tab ${activeLeftTab === 'submissions' ? 'tab-active' : ''}`}
            onClick={() => setActiveLeftTab('submissions')}
          >
            Submissions
          </button>

          <button 
            className={`tab ${activeLeftTab === 'chatAI' ? 'tab-active' : ''}`}
            onClick={() => setActiveLeftTab('chatAI')}
          >
            ChatAI
          </button>


        </div>

        {/* Left Content */}
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          {problemError && (
            <div role="alert" className="alert alert-error mb-5">
              <span>{problemError}</span>
            </div>
          )}
          {problem && (
            <>
              {activeLeftTab === 'description' && (
                <div>
                  <div className="flex items-center gap-4 mb-6">
                    <h1 className="text-2xl font-bold">{problem.title}</h1>
                    <div className={`badge badge-outline ${getDifficultyColor(problem.difficulty)}`}>
                      {problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1)}
                    </div>
                    <div className="badge badge-primary">{problem.tags}</div>
                  </div>

                  <div className="prose max-w-none">
                    <div className="whitespace-pre-wrap text-sm leading-relaxed">
                      {problem.description}
                    </div>
                  </div>

                  <div className="mt-8">
                    <h3 className="text-lg font-semibold mb-4">Examples:</h3>
                    <div className="space-y-4">
                      {problem.visibleTestCases.map((example, index) => (
                        <div key={index} className="bg-base-200 p-4 rounded-lg">
                          <h4 className="font-semibold mb-2">Example {index + 1}:</h4>
                          <div className="space-y-2 text-sm font-mono">
                            <div><strong>Input:</strong> {example.input}</div>
                            <div><strong>Output:</strong> {example.output}</div>
                            <div><strong>Explanation:</strong> {example.explanation}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeLeftTab === 'editorial' && (
                <div className="prose max-w-none">
                  <h2 className="text-xl font-bold mb-4">Editorial</h2>
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    <Editorial secureUrl={problem.secureUrl} thumbnailUrl={problem.thumbnailUrl} duration={problem.duration}/>
                  </div>
                </div>
              )}

              {activeLeftTab === 'solutions' && (
                <div>
                  <h2 className="text-xl font-bold mb-4">Solutions</h2>
                  <div className="space-y-6">
                    {problem.referenceSolution?.map((solution, index) => (
                      <div key={index} className="border border-base-300 rounded-lg">
                        <div className="bg-base-200 px-4 py-2 rounded-t-lg">
                          <h3 className="font-semibold">{problem?.title} - {solution?.language}</h3>
                        </div>
                        <div className="p-4">
                          <pre className="bg-base-300 p-4 rounded text-sm overflow-x-auto">
                            <code>{solution?.completeCode}</code>
                          </pre>
                        </div>
                      </div>
                    )) || <p className="text-gray-500">Solutions will be available after you solve the problem.</p>}
                  </div>
                </div>
              )}

              {activeLeftTab === 'submissions' && (
                <div>
                  <h2 className="text-xl font-bold mb-4">My Submissions</h2>
                  <div className="text-gray-500">
                            <SubmissionHistory key={`${problemId}-${historyRefreshKey}`} problemId={problemId} />
                  </div>
                </div>
              )}

              {activeLeftTab === 'chatAI' && (
                <div className="prose max-w-none">
                  <h2 className="text-xl font-bold mb-4">CHAT with AI</h2>
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    <ChatAi problem={problem}></ChatAi>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex min-h-0 flex-1 flex-col lg:w-1/2">
        {/* Right Tabs */}
        <div className="tabs tabs-bordered shrink-0 overflow-x-auto bg-[#222222] px-2 sm:px-4">
          <button 
            className={`tab ${activeRightTab === 'code' ? 'tab-active' : ''}`}
            onClick={() => setActiveRightTab('code')}
          >
            Code
          </button>
          <button 
            className={`tab ${activeRightTab === 'testcase' ? 'tab-active' : ''}`}
            onClick={() => setActiveRightTab('testcase')}
          >
            Testcase
          </button>
          <button 
            className={`tab ${activeRightTab === 'result' ? 'tab-active' : ''}`}
            onClick={() => setActiveRightTab('result')}
          >
            Result
          </button>
        </div>

        {/* Right Content */}
        <div className="flex-1 flex flex-col">
          {activeRightTab === 'code' && (
            <div className="flex-1 flex flex-col">
              {/* Language Selector */}
              <div className="flex items-center justify-between border-b border-white/10 bg-[#222222] p-3 sm:p-4">
                <div className="flex gap-2">
                  {['javascript', 'java', 'cpp'].map((lang) => (
                    <button
                      key={lang}
                      className={`btn btn-sm border-0 ${selectedLanguage === lang ? 'bg-[#ffa116] text-[#1a1a1a] hover:bg-[#ffb84d]' : 'bg-transparent text-zinc-400 hover:bg-white/5 hover:text-white'}`}
                      onClick={() => handleLanguageChange(lang)}
                    >
                      {lang === 'cpp' ? 'C++' : lang === 'javascript' ? 'JavaScript' : 'Java'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Monaco Editor */}
              <div className="min-h-0 flex-1">
                <Editor
                  height="100%"
                  language={getLanguageForMonaco(selectedLanguage)}
                  value={code}
                  onChange={handleEditorChange}
                  onMount={handleEditorDidMount}
                  theme="vs-dark"
                  options={{
                    fontSize: 14,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    tabSize: 2,
                    insertSpaces: true,
                    wordWrap: 'on',
                    lineNumbers: 'on',
                    glyphMargin: false,
                    folding: true,
                    lineDecorationsWidth: 10,
                    lineNumbersMinChars: 3,
                    renderLineHighlight: 'line',
                    selectOnLineNumbers: true,
                    roundedSelection: false,
                    readOnly: false,
                    cursorStyle: 'line',
                    mouseWheelZoom: true,
                  }}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between border-t border-white/10 bg-[#222222] p-3 sm:p-4">
                <div className="flex gap-2">
                  <button 
                    className="btn btn-ghost btn-sm"
                    onClick={() => setActiveRightTab('testcase')}
                  >
                    Console
                  </button>
                </div>
                <div className="flex gap-2">
                  <button
                    className={`btn btn-outline btn-sm ${loading ? 'loading' : ''}`}
                    onClick={handleRun}
                    disabled={loading}
                  >
                    Run
                  </button>
                  <button
                    className={`btn btn-primary btn-sm ${loading ? 'loading' : ''}`}
                    onClick={handleSubmitCode}
                    disabled={loading}
                  >
                    Submit
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeRightTab === 'testcase' && (
            <div className="min-h-0 flex-1 overflow-y-auto bg-[#1a1a1a] p-4 sm:p-5" aria-live="polite">
              <div className="mb-5 flex items-center gap-2">
                <Terminal size={18} className="text-[#ffa116]" />
                <h3 className="font-semibold text-white">Run results</h3>
              </div>
              {runResult ? (
                <div>
                  <div className={`mb-4 flex items-start gap-3 rounded-xl border p-4 ${runResult.success ? 'border-emerald-400/20 bg-emerald-400/[0.07]' : 'border-rose-400/20 bg-rose-400/[0.07]'}`}>
                    {runResult.success
                      ? <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-400" size={21} />
                      : <CircleX className="mt-0.5 shrink-0 text-rose-400" size={21} />}
                    <div>
                      <h4 className={`font-semibold ${runResult.success ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {runResult.success ? 'All test cases passed' : 'Run did not pass'}
                      </h4>
                      <p className="mt-1 text-sm leading-5 text-zinc-400">
                        {runResult.error
                          ? getUserErrorMessage(runResult.error, 'run')
                          : runResult.success
                            ? 'Your code produced the expected output for every example.'
                            : 'Review the test case details below and update your solution.'}
                      </p>
                    </div>
                  </div>

                  <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <ResultMetric
                      icon={<CheckCircle2 size={16} />}
                      label="Examples passed"
                      value={`${(runResult.testCases || []).filter((testCase) => Number(testCase.status_id) === 3).length} / ${(runResult.testCases || []).length}`}
                      color="text-emerald-400"
                    />
                    <ResultMetric
                      icon={<Activity size={16} />}
                      label="Runtime"
                      value={runResult.runtime != null ? `${runResult.runtime} sec` : '—'}
                      color="text-[#ffa116]"
                    />
                    <ResultMetric
                      icon={<Cpu size={16} />}
                      label="Memory"
                      value={runResult.memory != null ? `${runResult.memory} KB` : '—'}
                      color="text-sky-400"
                    />
                  </div>

                  {(runResult.testCases || []).length > 0 ? (
                    <div className="space-y-3">
                      {(runResult.testCases || []).map((testCase, index) => {
                        const passed = Number(testCase.status_id) === 3;
                        return (
                          <article key={index} className="overflow-hidden rounded-xl border border-white/10 bg-[#222222]">
                            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                              <span className="text-sm font-medium text-zinc-200">Example {index + 1}</span>
                              <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${passed ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {passed ? <CheckCircle2 size={15} /> : <CircleX size={15} />}
                                {passed ? 'Passed' : 'Not passed'}
                              </span>
                            </div>
                            <div className="grid gap-3 p-4 sm:grid-cols-3">
                              <ResultValue label="Input" value={testCase.stdin} />
                              <ResultValue label="Expected output" value={testCase.expected_output} />
                              <ResultValue label="Your output" value={testCase.stdout || 'No output'} />
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  ) : runResult.error ? (
                    <p className="rounded-xl border border-white/10 bg-[#222222] px-4 py-5 text-sm text-zinc-400">
                      No example output is available for this run.
                    </p>
                  ) : null}
                </div>
              ) : (
                <div className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#222222]/50 px-6 text-center">
                  <Terminal size={24} className="mb-3 text-zinc-600" />
                  <p className="text-sm font-medium text-zinc-300">Your run results will appear here</p>
                  <p className="mt-1 text-xs text-zinc-500">Run your code to check it against the example test cases.</p>
                </div>
              )}
            </div>
          )}

          {activeRightTab === 'result' && (
            <div className="min-h-0 flex-1 overflow-y-auto bg-[#1a1a1a] p-4 sm:p-5" aria-live="polite">
              <div className="mb-5 flex items-center gap-2">
                <Code2 size={18} className="text-[#ffa116]" />
                <h3 className="font-semibold text-white">Submission result</h3>
              </div>
              {submitResult ? (
                <div>
                  <div className={`mb-4 flex items-start gap-3 rounded-xl border p-4 ${submitResult.pending ? 'border-sky-400/20 bg-sky-400/[0.07]' : submitResult.accepted ? 'border-emerald-400/20 bg-emerald-400/[0.07]' : 'border-rose-400/20 bg-rose-400/[0.07]'}`}>
                    {submitResult.accepted
                      ? <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-400" size={22} />
                      : submitResult.pending
                        ? <Activity className="mt-0.5 shrink-0 text-sky-400" size={22} />
                        : <CircleX className="mt-0.5 shrink-0 text-rose-400" size={22} />}
                    <div>
                      <h4 className={`text-lg font-semibold ${submitResult.pending ? 'text-sky-300' : submitResult.accepted ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {submitResult.pending ? 'Evaluation in progress' : submitResult.accepted ? 'Accepted' : submitResult.status === 'error' ? 'Evaluation unavailable' : 'Not accepted'}
                      </h4>
                      <p className="mt-1 text-sm leading-5 text-zinc-400">
                        {submitResult.pending
                          ? 'Your submission is still being evaluated.'
                          : submitResult.accepted
                            ? 'Your solution passed all hidden test cases.'
                            : submitResult.status === 'error'
                              ? getUserErrorMessage(submitResult.errorMessage, 'submit')
                              : 'Your solution did not pass all test cases. Review it and try again.'}
                      </p>
                    </div>
                  </div>

                  <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <ResultMetric
                      icon={<CheckCircle2 size={16} />}
                      label="Test cases passed"
                      value={`${submitResult.passedTestCases ?? 0} / ${submitResult.totalTestCases ?? 0}`}
                      color="text-emerald-400"
                    />
                    <ResultMetric
                      icon={<Activity size={16} />}
                      label="Runtime"
                      value={submitResult.runtime != null ? `${submitResult.runtime} sec` : '—'}
                      color="text-[#ffa116]"
                    />
                    <ResultMetric
                      icon={<Cpu size={16} />}
                      label="Memory"
                      value={submitResult.memory != null ? `${submitResult.memory} KB` : '—'}
                      color="text-sky-400"
                    />
                  </div>
                </div>
              ) : (
                submitError ? (
                  <div role="alert" className="flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] p-4 text-sm text-rose-200">
                    <CircleX size={19} className="mt-0.5 shrink-0 text-rose-400" />
                    <span>{submitError}</span>
                  </div>
                ) : (
                  <div className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#222222]/50 px-6 text-center">
                    <Code2 size={24} className="mb-3 text-zinc-600" />
                    <p className="text-sm font-medium text-zinc-300">Your submission result will appear here</p>
                    <p className="mt-1 text-xs text-zinc-500">Submit your solution to evaluate it against all test cases.</p>
                  </div>
                )
              )}
              <div className="mt-8 border-t border-white/10 pt-5">
                <SubmissionHistory
                  key={`${problemId}-${historyRefreshKey}-result`}
                  problemId={problemId}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProblemPage;

function ResultMetric({ icon, label, value, color }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#222222] p-4">
      <div className={`mb-3 flex items-center gap-2 text-xs text-zinc-400 ${color}`}>
        {icon}
        <span className="text-zinc-400">{label}</span>
      </div>
      <p className="text-lg font-semibold text-zinc-100">{value}</p>
    </div>
  );
}

function ResultValue({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-500">{label}</p>
      <pre className="max-h-36 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-white/[0.06] bg-[#191919] p-3 font-mono text-xs leading-5 text-zinc-300">
        {value ?? '—'}
      </pre>
    </div>
  );
}