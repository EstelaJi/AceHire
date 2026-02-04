import http from 'http';
import express from 'express';
import cors from 'cors';
import { Server as SocketServer, Socket } from 'socket.io';
import { createClient } from 'redis';
import { Pool } from 'pg';
import axios from 'axios';
import { v4 as uuid } from 'uuid';
import FormData from 'form-data';
import { config } from './config';

type Role = 'ai' | 'candidate';

interface Message {
  role: Role;
  text: string;
  ts: number;
}

interface InterviewMeta {
  industry: string | null;
  level: string | null;
  messages: Message[];
  engineSessionId?: string;
}

interface CandidateTextPayload {
  text?: string;
}

interface CandidateAudioPayload {
  blob?: Blob | ArrayBuffer | Buffer | string;
}

interface InterviewStartPayload {
  industry?: string | null;
  level?: string | null;
}

interface AiAnalyzeResponse {
  reply?: string;
}

interface AiTranscribeResponse {
  text?: string;
}

interface AiQuestionResponse {
  question?: string;
}

// Coding interview interfaces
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

interface CodingSession {
  sessionId: string;
  problem: CodingProblem | null;
  submissions: Array<{
    code: string;
    language: string;
    evaluation: any;
    submittedAt: number;
  }>;
}

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new SocketServer(server, {
  cors: { origin: '*' }
});

const redis = createClient({ url: config.redisUrl });
redis.on('error', err => console.error('Redis error', err));

const pool = new Pool({ connectionString: config.postgresUrl });

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  } catch (err) {
    res.status(500).json({ status: 'error', detail: (err as Error).message });
  }
});

const interviews = new Map<string, InterviewMeta>(); // sessionId -> meta
const codingSessions = new Map<string, CodingSession>(); // sessionId -> coding session

// Problem cache to improve response time
interface CachedProblem {
  problem: CodingProblem;
  timestamp: number;
}
const problemCache = new Map<string, CachedProblem[]>(); // difficulty -> problems array
const CACHE_MAX_SIZE = 5; // Keep 5 problems per difficulty level
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes TTL

// Fallback problems when AI service is slow
const fallbackProblems: Record<string, CodingProblem[]> = {
  easy: [
    {
      id: 'fallback-easy-1',
      title: 'Two Sum',
      description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.',
      difficulty: 'easy',
      examples: [
        { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' },
        { input: 'nums = [3,2,4], target = 6', output: '[1,2]', explanation: 'Because nums[1] + nums[2] == 6, we return [1, 2].' }
      ],
      constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', '-10^9 <= target <= 10^9', 'Only one valid answer exists.'],
      starter_code: {
        python: 'class Solution:\n    def twoSum(self, nums: list[int], target: int) -> list[int]:\n        # Your code here\n        pass',
        javascript: '/**\n * @param {number[]} nums\n * @param {number} target\n * @return {number[]}\n */\nvar twoSum = function(nums, target) {\n    // Your code here\n};',
        java: 'class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Your code here\n        return new int[0];\n    }\n}',
        cpp: 'class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Your code here\n        return {};\n    }\n};'
      },
      test_cases: [
        { input: '[2,7,11,15], 9', output: '[0,1]' },
        { input: '[3,2,4], 6', output: '[1,2]' },
        { input: '[3,3], 6', output: '[0,1]' }
      ],
      hints: ['Consider using a hash map to store values you\'ve seen', 'For each number, check if target - current exists in the map'],
      time_complexity: 'O(n)',
      space_complexity: 'O(n)'
    },
    {
      id: 'fallback-easy-2',
      title: 'Reverse String',
      description: 'Write a function that reverses a string. The input string is given as an array of characters s.\n\nYou must do this by modifying the input array in-place with O(1) extra memory.',
      difficulty: 'easy',
      examples: [
        { input: 's = ["h","e","l","l","o"]', output: '["o","l","l","e","h"]', explanation: '' },
        { input: 's = ["H","a","n","n","a","h"]', output: '["h","a","n","n","a","H"]', explanation: '' }
      ],
      constraints: ['1 <= s.length <= 10^5', 's[i] is a printable ascii character.'],
      starter_code: {
        python: 'class Solution:\n    def reverseString(self, s: list[str]) -> None:\n        """\n        Do not return anything, modify s in-place instead.\n        """\n        # Your code here\n        pass',
        javascript: '/**\n * @param {character[]} s\n * @return {void} Do not return anything, modify s in-place instead.\n */\nvar reverseString = function(s) {\n    // Your code here\n};',
        java: 'class Solution {\n    public void reverseString(char[] s) {\n        // Your code here\n    }\n}',
        cpp: 'class Solution {\npublic:\n    void reverseString(vector<char>& s) {\n        // Your code here\n    }\n};'
      },
      test_cases: [
        { input: '["h","e","l","l","o"]', output: '["o","l","l","e","h"]' },
        { input: '["H","a","n","n","a","h"]', output: '["h","a","n","n","a","H"]' }
      ],
      hints: ['Use two pointers approach', 'Swap characters from both ends moving towards center'],
      time_complexity: 'O(n)',
      space_complexity: 'O(1)'
    }
  ],
  medium: [
    {
      id: 'fallback-medium-1',
      title: 'LRU Cache',
      description: 'Design a data structure that follows the constraints of a Least Recently Used (LRU) cache.\n\nImplement the LRUCache class:\n- LRUCache(int capacity) Initialize the LRU cache with positive size capacity.\n- int get(int key) Return the value of the key if the key exists, otherwise return -1.\n- void put(int key, int value) Update the value of the key if the key exists. Otherwise, add the key-value pair to the cache. If the number of keys exceeds the capacity from this operation, evict the least recently used key.',
      difficulty: 'medium',
      examples: [
        { input: '["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get"]\n[[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]]', output: '[null, null, null, 1, null, -1, null, -1, 3, 4]', explanation: 'LRUCache lRUCache = new LRUCache(2);\nlRUCache.put(1, 1); // cache is {1=1}\nlRUCache.put(2, 2); // cache is {1=1, 2=2}\nlRUCache.get(1);    // return 1\nlRUCache.put(3, 3); // LRU key was 2, evicts key 2, cache is {1=1, 3=3}\nlRUCache.get(2);    // returns -1 (not found)\nlRUCache.put(4, 4); // LRU key was 1, evicts key 1, cache is {4=4, 3=3}\nlRUCache.get(1);    // return -1 (not found)\nlRUCache.get(3);    // return 3\nlRUCache.get(4);    // return 4' }
      ],
      constraints: ['1 <= capacity <= 3000', '0 <= key <= 10^4', '0 <= value <= 10^5', 'At most 2 * 10^5 calls will be made to get and put.'],
      starter_code: {
        python: 'class LRUCache:\n\n    def __init__(self, capacity: int):\n        # Your code here\n        pass\n\n    def get(self, key: int) -> int:\n        # Your code here\n        pass\n\n    def put(self, key: int, value: int) -> None:\n        # Your code here\n        pass',
        javascript: '/**\n * @param {number} capacity\n */\nvar LRUCache = function(capacity) {\n    // Your code here\n};\n\n/** \n * @param {number} key\n * @return {number}\n */\nLRUCache.prototype.get = function(key) {\n    // Your code here\n};\n\n/** \n * @param {number} key \n * @param {number} value\n * @return {void}\n */\nLRUCache.prototype.put = function(key, value) {\n    // Your code here\n};',
        java: 'class LRUCache {\n    public LRUCache(int capacity) {\n        // Your code here\n    }\n    \n    public int get(int key) {\n        // Your code here\n        return -1;\n    }\n    \n    public void put(int key, int value) {\n        // Your code here\n    }\n}',
        cpp: 'class LRUCache {\npublic:\n    LRUCache(int capacity) {\n        // Your code here\n    }\n    \n    int get(int key) {\n        // Your code here\n        return -1;\n    }\n    \n    void put(int key, int value) {\n        // Your code here\n    }\n};'
      },
      test_cases: [
        { input: 'LRUCache(2), put(1,1), put(2,2), get(1)', output: '1' },
        { input: 'LRUCache(2), put(1,1), put(2,2), put(3,3), get(2)', output: '-1' }
      ],
      hints: ['Use a hash map combined with a doubly linked list', 'The hash map provides O(1) access, the linked list maintains order'],
      time_complexity: 'O(1) for get and put',
      space_complexity: 'O(capacity)'
    }
  ],
  hard: [
    {
      id: 'fallback-hard-1',
      title: 'Trapping Rain Water',
      description: 'Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
      difficulty: 'hard',
      examples: [
        { input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6', explanation: 'The above elevation map is represented by array [0,1,0,2,1,0,1,3,2,1,2,1]. In this case, 6 units of rain water are being trapped.' },
        { input: 'height = [4,2,0,3,2,5]', output: '9', explanation: '' }
      ],
      constraints: ['n == height.length', '1 <= n <= 2 * 10^4', '0 <= height[i] <= 10^5'],
      starter_code: {
        python: 'class Solution:\n    def trap(self, height: list[int]) -> int:\n        # Your code here\n        pass',
        javascript: '/**\n * @param {number[]} height\n * @return {number}\n */\nvar trap = function(height) {\n    // Your code here\n};',
        java: 'class Solution {\n    public int trap(int[] height) {\n        // Your code here\n        return 0;\n    }\n}',
        cpp: 'class Solution {\npublic:\n    int trap(vector<int>& height) {\n        // Your code here\n        return 0;\n    }\n};'
      },
      test_cases: [
        { input: '[0,1,0,2,1,0,1,3,2,1,2,1]', output: '6' },
        { input: '[4,2,0,3,2,5]', output: '9' },
        { input: '[3,0,2,0,4]', output: '7' }
      ],
      hints: ['Think about how much water can be trapped at each position', 'Water at position i = min(max_left, max_right) - height[i]', 'Can you solve it with two pointers for O(1) space?'],
      time_complexity: 'O(n)',
      space_complexity: 'O(1) with two pointers'
    }
  ]
};

// Get a random fallback problem
function getFallbackProblem(difficulty: string): CodingProblem {
  const problems = fallbackProblems[difficulty] || fallbackProblems.medium;
  const randomIndex = Math.floor(Math.random() * problems.length);
  const problem = problems[randomIndex];
  // Return a copy with new ID
  return {
    ...problem,
    id: `${problem.id}-${Date.now()}`
  };
}

// Pre-generate problems in background
async function pregenerateProblems() {
  const difficulties = ['easy', 'medium', 'hard'];
  
  for (const difficulty of difficulties) {
    const existing = problemCache.get(difficulty) || [];
    const needed = CACHE_MAX_SIZE - existing.length;
    
    if (needed > 0) {
      console.log(`Pre-generating ${needed} ${difficulty} problems...`);
      
      for (let i = 0; i < needed; i++) {
        try {
          const { data } = await axios.post(`${config.aiServiceUrl}/coding/problem`, {
            difficulty
          }, { timeout: 60000 });
          
          if (data.success && data.problem) {
            existing.push({
              problem: data.problem,
              timestamp: Date.now()
            });
          }
        } catch (err) {
          console.error(`Failed to pre-generate ${difficulty} problem:`, (err as Error).message);
        }
      }
      
      problemCache.set(difficulty, existing);
    }
  }
}

// Initial pre-generation
setTimeout(pregenerateProblems, 5000);
// Refresh cache periodically
setInterval(pregenerateProblems, 10 * 60 * 1000); // Every 10 minutes

// Get a problem from cache or generate new one
async function getOrGenerateProblem(difficulty: string, timeoutMs: number = 10000): Promise<CodingProblem | null> {
  const cached = problemCache.get(difficulty) || [];
  const now = Date.now();
  
  // Filter out expired problems
  const valid = cached.filter(c => now - c.timestamp < CACHE_TTL);
  
  if (valid.length > 0) {
    // Use the first valid problem and remove it from cache
    const problem = valid[0].problem;
    problemCache.set(difficulty, valid.slice(1));
    
    // Trigger background refill
    setTimeout(() => pregenerateProblems(), 100);
    
    return problem;
  }
  
  // No cache available, try to generate with timeout
  try {
    const { data } = await axios.post(`${config.aiServiceUrl}/coding/problem`, {
      difficulty
    }, { timeout: timeoutMs });
    
    if (data.success && data.problem) {
      return data.problem;
    }
  } catch (err) {
    console.error(`Error generating problem from AI service: ${(err as Error).message}`);
    console.log(`Using fallback problem for difficulty: ${difficulty}`);
    
    // Return fallback problem instead of null
    return getFallbackProblem(difficulty);
  }
  
  return null;
}

// ==================== Coding Interview HTTP Routes ====================

// Generate a new coding problem
app.post('/api/coding/problem', async (req, res) => {
  try {
    const { difficulty = 'medium' } = req.body;
    
    // Try to get problem with 8 second timeout
    const problem = await getOrGenerateProblem(difficulty, 8000);
    
    if (problem) {
      // Create a new coding session
      const sessionId = uuid();
      const codingSession: CodingSession = {
        sessionId,
        problem: problem,
        submissions: []
      };
      codingSessions.set(sessionId, codingSession);
      
      res.json({
        success: true,
        sessionId,
        problem: problem
      });
    } else {
      res.status(500).json({ success: false, error: 'Failed to generate problem' });
    }
  } catch (err) {
    console.error('Error generating coding problem:', (err as Error).message);
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// Get current problem for a session
app.get('/api/coding/problem/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = codingSessions.get(sessionId);
    
    if (!session) {
      res.status(404).json({ success: false, error: 'Session not found' });
      return;
    }
    
    res.json({
      success: true,
      problem: session.problem
    });
  } catch (err) {
    console.error('Error getting problem:', (err as Error).message);
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// Submit code for evaluation
app.post('/api/coding/submit', async (req, res) => {
  try {
    const { sessionId, code, language, userOutput } = req.body;
    
    const session = codingSessions.get(sessionId);
    if (!session) {
      res.status(404).json({ success: false, error: 'Session not found' });
      return;
    }
    
    if (!session.problem) {
      res.status(400).json({ success: false, error: 'No problem in session' });
      return;
    }
    
    const { data } = await axios.post(`${config.aiServiceUrl}/coding/evaluate`, {
      problem: session.problem,
      code,
      language,
      user_output: userOutput
    });
    
    if (data.success && data.evaluation) {
      // Store submission
      session.submissions.push({
        code,
        language,
        evaluation: data.evaluation,
        submittedAt: Date.now()
      });
      
      res.json({
        success: true,
        evaluation: data.evaluation
      });
    } else {
      res.status(500).json({ success: false, error: 'Evaluation failed' });
    }
  } catch (err) {
    console.error('Error submitting code:', (err as Error).message);
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// Check code syntax
app.post('/api/coding/syntax-check', async (req, res) => {
  try {
    const { code, language } = req.body;
    
    const { data } = await axios.post(`${config.aiServiceUrl}/coding/syntax-check`, {
      code,
      language
    });
    
    res.json(data);
  } catch (err) {
    console.error('Error checking syntax:', (err as Error).message);
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// Get submission history
app.get('/api/coding/submissions/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = codingSessions.get(sessionId);
    
    if (!session) {
      res.status(404).json({ success: false, error: 'Session not found' });
      return;
    }
    
    res.json({
      success: true,
      submissions: session.submissions
    });
  } catch (err) {
    console.error('Error getting submissions:', (err as Error).message);
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

async function sendInitialQuestion(sessionId: string, meta: InterviewMeta) {
  try {
    const { data } = await axios.post<AiQuestionResponse>(`${config.aiServiceUrl}/question`, {
      industry: meta.industry,
      level: meta.level
    });
    const question = data.question || 'Tell me about yourself.';
    meta.messages.push({ role: 'ai', text: question, ts: Date.now() });
    io.to(sessionId).emit('ai:message', { text: question });
  } catch (err) {
    console.error('AI question fetch failed', (err as Error).message);
    const fallback = 'Tell me about yourself.';
    meta.messages.push({ role: 'ai', text: fallback, ts: Date.now() });
    io.to(sessionId).emit('ai:message', { text: fallback });
  }
}

io.on('connection', socket => {
  const sessionId = uuid();
  const meta: InterviewMeta = { industry: null, level: null, messages: [] };

  interviews.set(sessionId, meta);
  socket.join(sessionId);
  socket.emit('system:welcome', { sessionId });

  socket.on('interview:start', async (payload: InterviewStartPayload = {}) => {
    meta.industry = payload.industry ?? null;
    meta.level = payload.level ?? null;
    try {
      console.log(`Starting interview engine for ${meta.industry} ${meta.level} role`);
      const { data } = await axios.post<{ session_id: string; question: string }>(
        `${config.aiServiceUrl}/engine/start`,
        {
          job_description: `${meta.industry || 'general'} ${meta.level || ''} role`,
          candidate_info: { level: meta.level, industry: meta.industry }
        },
        {
          timeout: 30000, // 30 second timeout
        }
      );
      meta.engineSessionId = data.session_id;
      const first = data.question || 'Tell me about yourself.';
      meta.messages.push({ role: 'ai', text: first, ts: Date.now() });
      io.to(sessionId).emit('ai:message', { text: first });
      console.log(`Interview engine started successfully, session: ${data.session_id}`);
    } catch (err) {
      const axiosError = err as { response?: { status?: number; data?: unknown }; message?: string };
      if (axiosError.response) {
        console.error(`Engine start failed: ${axiosError.response.status}`, axiosError.response.data);
        io.to(sessionId).emit('system:error', {
          message: `Failed to start interview engine: ${axiosError.response.status}. Using fallback.`
        });
      } else {
        console.error('Engine start failed:', (err as Error).message);
        io.to(sessionId).emit('system:error', {
          message: `Failed to start interview engine: ${(err as Error).message}. Using fallback.`
        });
      }
      await sendInitialQuestion(sessionId, meta);
    }
  });

  socket.on('candidate:text', async (payload: CandidateTextPayload = {}) => {
    const text = payload.text?.trim() || '';
    meta.messages.push({ role: 'candidate', text, ts: Date.now() });
    io.to(sessionId).emit('candidate:text:ack', { text });
    try {
      if (meta.engineSessionId) {
        const { data } = await axios.post(`${config.aiServiceUrl}/engine/next`, {
          session_id: meta.engineSessionId,
          text
        });
        if (data.action === 'ask_question') {
          const aiText = data.question;
          meta.messages.push({ role: 'ai', text: aiText, ts: Date.now() });
          io.to(sessionId).emit('ai:message', { text: aiText });
        } else if (data.action === 'end_interview') {
          io.to(sessionId).emit('interview:report', data.report);
        }
      } else {
        const { data } = await axios.post<AiAnalyzeResponse>(`${config.aiServiceUrl}/analyze`, {
          text,
          industry: meta.industry,
          level: meta.level
        });
        const aiText = data.reply || 'AI 回复占位符';
        meta.messages.push({ role: 'ai', text: aiText, ts: Date.now() });
        io.to(sessionId).emit('ai:message', { text: aiText });
      }
    } catch (err) {
      console.error('AI service failed', (err as Error).message);
      io.to(sessionId).emit('system:error', { message: 'AI 服务暂不可用' });
    }
  });

  socket.on('candidate:audio', async (payload: CandidateAudioPayload = {}) => {
    if (!payload.blob) {
      console.error('No audio blob received');
      return;
    }
    try {
      await redis.lPush('audio_queue', JSON.stringify({ sessionId, createdAt: Date.now() }));
      
      // Convert blob to Buffer for FormData
      let audioBuffer: Buffer;
      if (Buffer.isBuffer(payload.blob)) {
        audioBuffer = payload.blob;
      } else if (payload.blob instanceof ArrayBuffer) {
        audioBuffer = Buffer.from(payload.blob);
      } else if (typeof payload.blob === 'string') {
        // Base64 encoded string
        audioBuffer = Buffer.from(payload.blob, 'base64');
      } else {
        // Blob object - convert to ArrayBuffer first
        console.error('Unsupported blob type, expected Buffer or ArrayBuffer');
        io.to(sessionId).emit('system:error', { message: 'Unsupported audio format' });
        return;
      }
      
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('file', audioBuffer, {
        filename: 'audio.webm',
        contentType: 'audio/webm',
      });
      
      console.log(`Sending audio to AI service for transcription, size: ${audioBuffer.length} bytes`);
      
      const { data } = await axios.post<AiTranscribeResponse>(
        `${config.aiServiceUrl}/transcribe`,
        formData,
        {
          headers: {
            ...formData.getHeaders(),
          },
          maxContentLength: Infinity,
          maxBodyLength: Infinity,
          timeout: 30000, // 30 second timeout for transcription
        }
      );
      
      const transcript = data.text || '';
      console.log(`Transcription result: ${transcript.substring(0, 100)}...`);
      
      if (meta.engineSessionId && transcript) {
        const { data: next } = await axios.post(`${config.aiServiceUrl}/engine/next`, {
          session_id: meta.engineSessionId,
          text: transcript
        });
        if (next.action === 'ask_question') {
          meta.messages.push({ role: 'candidate', text: transcript, ts: Date.now() });
          meta.messages.push({ role: 'ai', text: next.question, ts: Date.now() });
          io.to(sessionId).emit('candidate:text:ack', { text: transcript });
          io.to(sessionId).emit('ai:message', { text: next.question });
        } else if (next.action === 'end_interview') {
          io.to(sessionId).emit('interview:report', next.report);
        }
      } else if (transcript) {
        // If no engine session, use fallback analyze endpoint
        meta.messages.push({ role: 'candidate', text: transcript, ts: Date.now() });
        io.to(sessionId).emit('candidate:text:ack', { text: transcript });
        
        const { data: analyzeData } = await axios.post<AiAnalyzeResponse>(`${config.aiServiceUrl}/analyze`, {
          text: transcript,
          industry: meta.industry,
          level: meta.level
        });
        const aiText = analyzeData.reply || 'Thank you for your answer.';
        meta.messages.push({ role: 'ai', text: aiText, ts: Date.now() });
        io.to(sessionId).emit('ai:message', { text: aiText });
      } else {
        const aiText = 'Audio received, but transcription was empty. Please try again.';
        meta.messages.push({ role: 'ai', text: aiText, ts: Date.now() });
        io.to(sessionId).emit('ai:message', { text: aiText });
      }
    } catch (err) {
      console.error('Audio handling failed:', err);
      const errorMessage = err instanceof Error ? err.message : 'Audio handling failed';
      const axiosError = err as { response?: { status?: number; data?: unknown }; message?: string };
      
      if (axiosError.response) {
        console.error(`AI service error: ${axiosError.response.status}`, axiosError.response.data);
        io.to(sessionId).emit('system:error', { 
          message: `Audio transcription failed: ${axiosError.response.status} - ${JSON.stringify(axiosError.response.data)}` 
        });
      } else {
        io.to(sessionId).emit('system:error', { 
          message: `Audio handling failed: ${errorMessage}` 
        });
      }
    }
  });

  socket.on('interview:report', () => {
    const questionCount = meta.messages.filter(m => m.role === 'ai').length;
    const answerCount = meta.messages.filter(m => m.role === 'candidate').length;
    const summary =
      meta.messages.slice(-3).map(m => `${m.role === 'ai' ? 'AI' : '你'}: ${m.text}`).join(' | ') ||
      'No conversation';
    io.to(sessionId).emit('interview:report', {
      industry: meta.industry,
      level: meta.level,
      questionCount,
      answerCount,
      summary
    });
  });

  socket.on('disconnect', () => {
    socket.leave(sessionId);
    interviews.delete(sessionId);
  });
});

async function start() {
  await redis.connect();
  server.listen(config.port, () => {
    console.log(`API server listening on http://localhost:${config.port}`);
  });
}

start().catch(err => {
  console.error('Failed to start server', err);
  process.exit(1);
});

