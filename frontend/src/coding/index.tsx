import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button, Select, Card, Spin, Alert, Tag, Tabs, Tooltip, Progress, Modal, message } from 'antd';
import { 
  Play, 
  CheckCircle, 
  XCircle, 
  Lightbulb, 
  Clock, 
  Code2, 
  RotateCcw,
  Send,
  ChevronLeft,
  Trophy,
  AlertCircle
} from 'lucide-react';
import Editor from '@monaco-editor/react';
import axios from 'axios';

const { Option } = Select;

interface CodingProblem {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  examples: Array<{ input: string; output: string; explanation?: string }>;
  constraints: string[];
  starter_code: Record<string, string>;
  test_cases: Array<{ input: string; output: string }>;
  hints: string[];
  time_complexity: string;
  space_complexity: string;
}

interface EvaluationResult {
  status: string;
  score: number;
  feedback: string;
  suggestions: string[];
  time_complexity_analysis: string;
  space_complexity_analysis: string;
  code_quality_score: number;
  correctness_analysis: string;
  edge_cases_handled: string[];
  edge_cases_missed: string[];
}

const LANGUAGE_OPTIONS = [
  { value: 'python', label: 'Python', extension: 'py' },
  { value: 'javascript', label: 'JavaScript', extension: 'js' },
  { value: 'java', label: 'Java', extension: 'java' },
  { value: 'cpp', label: 'C++', extension: 'cpp' },
];

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: 'green',
  medium: 'orange',
  hard: 'red',
};

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function CodingPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [difficulty, setDifficulty] = useState<string>(searchParams.get('difficulty') || 'medium');
  const [language, setLanguage] = useState<string>('python');
  const [code, setCode] = useState<string>('');
  const [problem, setProblem] = useState<CodingProblem | null>(null);
  const [sessionId, setSessionId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [activeTab, setActiveTab] = useState('description');
  const [showResultModal, setShowResultModal] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [timerStarted, setTimerStarted] = useState(false);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerStarted && !evaluation) {
      interval = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerStarted, evaluation]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const generateProblem = useCallback(async () => {
    setLoading(true);
    setProblem(null);
    setEvaluation(null);
    setCode('');
    setElapsedTime(0);
    setTimerStarted(false);
    
    try {
      const response = await axios.post(`${API_BASE_URL}/api/coding/problem`, {
        difficulty
      });
      
      if (response.data.success) {
        setProblem(response.data.problem);
        setSessionId(response.data.sessionId);
        // Set initial code based on selected language
        const starterCode = response.data.problem.starter_code?.[language] || '';
        setCode(starterCode);
        setTimerStarted(true);
        message.success('New problem generated!');
      } else {
        message.error('Failed to generate problem');
      }
    } catch (error) {
      console.error('Error generating problem:', error);
      message.error('Error generating problem. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [difficulty, language]);



  // Update code when language changes
  useEffect(() => {
    if (problem) {
      const starterCode = problem.starter_code?.[language] || '';
      setCode(starterCode);
    }
  }, [language, problem]);

  const handleSubmit = async () => {
    if (!code.trim()) {
      message.warning('Please write some code before submitting');
      return;
    }

    setSubmitting(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/api/coding/submit`, {
        sessionId,
        code,
        language
      });

      if (response.data.success) {
        setEvaluation(response.data.evaluation);
        setShowResultModal(true);
        message.success('Code submitted successfully!');
      } else {
        message.error(response.data.error || 'Submission failed');
      }
    } catch (error) {
      console.error('Error submitting code:', error);
      message.error('Error submitting code. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDifficultyChange = (value: string) => {
    setDifficulty(value);
    setSearchParams({ difficulty: value });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#52c41a';
    if (score >= 60) return '#faad14';
    return '#f5222d';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'correct':
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'partially_correct':
        return <AlertCircle className="w-6 h-6 text-orange-500" />;
      case 'incorrect':
        return <XCircle className="w-6 h-6 text-red-500" />;
      default:
        return <AlertCircle className="w-6 h-6 text-gray-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'correct':
        return 'Correct!';
      case 'partially_correct':
        return 'Partially Correct';
      case 'incorrect':
        return 'Incorrect';
      default:
        return 'Error';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                icon={<ChevronLeft className="w-4 h-4" />} 
                onClick={() => navigate('/')}
              >
                Back
              </Button>
              <div className="flex items-center gap-2">
                <Code2 className="w-6 h-6 text-blue-600" />
                <span className="font-semibold text-lg">Coding Interview</span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {timerStarted && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span className="font-mono">{formatTime(elapsedTime)}</span>
                </div>
              )}
              
              <Select
                value={difficulty}
                onChange={handleDifficultyChange}
                style={{ width: 120 }}
                disabled={loading}
              >
                <Option value="easy">
                  <Tag color="green">Easy</Tag>
                </Option>
                <Option value="medium">
                  <Tag color="orange">Medium</Tag>
                </Option>
                <Option value="hard">
                  <Tag color="red">Hard</Tag>
                </Option>
              </Select>
              
              <Button
                type="primary"
                icon={<RotateCcw className="w-4 h-4" />}
                onClick={generateProblem}
                loading={loading}
              >
                Generate
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-4">
        {loading ? (
          <div className="flex items-center justify-center" style={{ height: 'calc(100vh - 200px)' }}>
            <div className="text-center">
              <Spin size="large" />
              <p className="mt-4 text-gray-500">Generating problem...</p>
              <p className="mt-2 text-gray-400 text-sm">This may take a few seconds</p>
            </div>
          </div>
        ) : problem ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" style={{ height: 'calc(100vh - 140px)', minHeight: '600px' }}>
            {/* Left Panel - Problem Description */}
            <div className="flex flex-col gap-4 overflow-hidden h-full">
              <Card className="flex-1 overflow-auto" bodyStyle={{ height: '100%', overflow: 'auto' }}>
                <Tabs activeKey={activeTab} onChange={setActiveTab}>
                  <Tabs.TabPane tab="Description" key="description">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h1 className="text-xl font-bold">{problem.title}</h1>
                        <Tag color={DIFFICULTY_COLORS[problem.difficulty]}>
                          {problem.difficulty.toUpperCase()}
                        </Tag>
                      </div>
                      
                      <div className="prose max-w-none">
                        <div className="whitespace-pre-wrap text-gray-700">
                          {problem.description}
                        </div>
                      </div>

                      {problem.examples && problem.examples.length > 0 && (
                        <div className="space-y-3">
                          <h3 className="font-semibold text-gray-900">Examples:</h3>
                          {problem.examples.map((example, idx) => (
                            <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                              <div className="mb-2">
                                <span className="font-medium text-gray-700">Input: </span>
                                <code className="bg-gray-200 px-2 py-1 rounded text-sm">
                                  {example.input}
                                </code>
                              </div>
                              <div className="mb-2">
                                <span className="font-medium text-gray-700">Output: </span>
                                <code className="bg-gray-200 px-2 py-1 rounded text-sm">
                                  {example.output}
                                </code>
                              </div>
                              {example.explanation && (
                                <div className="text-gray-600 text-sm">
                                  <span className="font-medium">Explanation: </span>
                                  {example.explanation}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {problem.constraints && problem.constraints.length > 0 && (
                        <div>
                          <h3 className="font-semibold text-gray-900 mb-2">Constraints:</h3>
                          <ul className="list-disc list-inside space-y-1 text-gray-700">
                            {problem.constraints.map((constraint, idx) => (
                              <li key={idx}>{constraint}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="flex gap-4 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Expected Time: </span>
                          {problem.time_complexity}
                        </div>
                        <div>
                          <span className="font-medium">Expected Space: </span>
                          {problem.space_complexity}
                        </div>
                      </div>
                    </div>
                  </Tabs.TabPane>
                  
                  <Tabs.TabPane tab="Hints" key="hints">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-amber-600">
                        <Lightbulb className="w-5 h-5" />
                        <span className="font-semibold">Hints</span>
                      </div>
                      
                      {showHints ? (
                        <div className="space-y-3">
                          {problem.hints?.map((hint, idx) => (
                            <Alert
                              key={idx}
                              message={`Hint ${idx + 1}`}
                              description={hint}
                              type="info"
                              showIcon
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <p className="text-gray-500 mb-4">
                            Hints are hidden. Click below to reveal them.
                          </p>
                          <Button onClick={() => setShowHints(true)}>
                            Show Hints
                          </Button>
                        </div>
                      )}
                    </div>
                  </Tabs.TabPane>
                  
                  <Tabs.TabPane tab="Test Cases" key="testcases">
                    <div className="space-y-4">
                      <h3 className="font-semibold text-gray-900">Test Cases:</h3>
                      {problem.test_cases?.map((testCase, idx) => (
                        <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                          <div className="mb-2">
                            <span className="font-medium text-gray-700">Input: </span>
                            <code className="bg-gray-200 px-2 py-1 rounded text-sm">
                              {testCase.input}
                            </code>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Expected Output: </span>
                            <code className="bg-gray-200 px-2 py-1 rounded text-sm">
                              {testCase.output}
                            </code>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Tabs.TabPane>
                </Tabs>
              </Card>
            </div>

            {/* Right Panel - Code Editor */}
            <div className="flex flex-col gap-4 h-full">
              <Card className="flex-1 flex flex-col" bodyStyle={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <div className="flex items-center justify-between mb-3 flex-shrink-0">
                  <Select
                    value={language}
                    onChange={setLanguage}
                    style={{ width: 150 }}
                  >
                    {LANGUAGE_OPTIONS.map(lang => (
                      <Option key={lang.value} value={lang.value}>
                        {lang.label}
                      </Option>
                    ))}
                  </Select>
                  
                  <div className="flex gap-2">
                    <Tooltip title="Reset to starter code">
                      <Button
                        icon={<RotateCcw className="w-4 h-4" />}
                        onClick={() => {
                          const starterCode = problem.starter_code?.[language] || '';
                          setCode(starterCode);
                        }}
                      >
                        Reset
                      </Button>
                    </Tooltip>
                  </div>
                </div>

                <div className="flex-1 border rounded-lg overflow-hidden" style={{ minHeight: '400px' }}>
                  <Editor
                    height="100%"
                    language={language}
                    value={code}
                    onChange={(value) => setCode(value || '')}
                    theme="vs-light"
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      lineNumbers: 'on',
                      roundedSelection: false,
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      tabSize: 4,
                      wordWrap: 'on',
                    }}
                  />
                </div>

                <div className="mt-4 flex justify-end flex-shrink-0">
                  <Button
                    type="primary"
                    size="large"
                    icon={<Send className="w-4 h-4" />}
                    onClick={handleSubmit}
                    loading={submitting}
                    disabled={!code.trim()}
                  >
                    Submit Solution
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center" style={{ height: 'calc(100vh - 200px)' }}>
            <div className="text-center">
              <Code2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">Ready to code?</p>
              <p className="text-gray-400 mb-6">Select a difficulty and click Generate to start</p>
              <Button
                type="primary"
                size="large"
                icon={<RotateCcw className="w-4 h-4" />}
                onClick={generateProblem}
                loading={loading}
              >
                Generate Problem
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* Result Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            {evaluation && getStatusIcon(evaluation.status)}
            <span>Evaluation Result</span>
          </div>
        }
        open={showResultModal}
        onCancel={() => setShowResultModal(false)}
        footer={[
          <Button key="close" onClick={() => setShowResultModal(false)}>
            Close
          </Button>,
          <Button 
            key="new" 
            type="primary" 
            onClick={() => {
              setShowResultModal(false);
              generateProblem();
            }}
          >
            Try New Problem
          </Button>
        ]}
        width={700}
      >
        {evaluation && (
          <div className="space-y-6">
            {/* Score Overview */}
            <div className="flex items-center justify-center gap-8 py-4">
              <div className="text-center">
                <Progress
                  type="circle"
                  percent={evaluation.score}
                  strokeColor={getScoreColor(evaluation.score)}
                  format={(percent) => (
                    <div className="text-center">
                      <div className="text-2xl font-bold" style={{ color: getScoreColor(evaluation.score) }}>
                        {percent}
                      </div>
                      <div className="text-xs text-gray-500">Score</div>
                    </div>
                  )}
                />
              </div>
              <div className="text-center">
                <Progress
                  type="circle"
                  percent={evaluation.code_quality_score}
                  strokeColor={getScoreColor(evaluation.code_quality_score)}
                  format={(percent) => (
                    <div className="text-center">
                      <div className="text-2xl font-bold" style={{ color: getScoreColor(evaluation.code_quality_score) }}>
                        {percent}
                      </div>
                      <div className="text-xs text-gray-500">Quality</div>
                    </div>
                  )}
                />
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold" style={{ color: getScoreColor(evaluation.score) }}>
                  {getStatusText(evaluation.status)}
                </div>
                <div className="text-sm text-gray-500 mt-1">
                  Time: {formatTime(elapsedTime)}
                </div>
              </div>
            </div>

            {/* Feedback */}
            <Alert
              message="Feedback"
              description={evaluation.feedback}
              type={evaluation.status === 'correct' ? 'success' : evaluation.status === 'partially_correct' ? 'warning' : 'error'}
              showIcon
            />

            {/* Complexity Analysis */}
            <div className="grid grid-cols-2 gap-4">
              <Card size="small" title="Time Complexity">
                <p className="text-sm text-gray-700">{evaluation.time_complexity_analysis}</p>
              </Card>
              <Card size="small" title="Space Complexity">
                <p className="text-sm text-gray-700">{evaluation.space_complexity_analysis}</p>
              </Card>
            </div>

            {/* Suggestions */}
            {evaluation.suggestions && evaluation.suggestions.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2">Suggestions for Improvement:</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  {evaluation.suggestions.map((suggestion, idx) => (
                    <li key={idx}>{suggestion}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Edge Cases */}
            {(evaluation.edge_cases_handled?.length > 0 || evaluation.edge_cases_missed?.length > 0) && (
              <div className="grid grid-cols-2 gap-4">
                {evaluation.edge_cases_handled?.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2 text-green-600">Edge Cases Handled:</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
                      {evaluation.edge_cases_handled.map((edgeCase, idx) => (
                        <li key={idx}>{edgeCase}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {evaluation.edge_cases_missed?.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2 text-red-600">Edge Cases Missed:</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
                      {evaluation.edge_cases_missed.map((edgeCase, idx) => (
                        <li key={idx}>{edgeCase}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
