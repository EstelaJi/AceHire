"""
Coding Problem Generator for AI Interview Service
"""

import os
import json
from typing import Dict, List, Optional, Any
from dataclasses import dataclass
from enum import Enum
import logging

from langchain_core.prompts import ChatPromptTemplate, HumanMessagePromptTemplate
from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage
from langchain_core.output_parsers import JsonOutputParser

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class DifficultyLevel(Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"


@dataclass
class CodingProblem:
    id: str
    title: str
    description: str
    difficulty: str
    examples: List[Dict[str, Any]]
    constraints: List[str]
    starter_code: Dict[str, str]  # language -> code
    test_cases: List[Dict[str, Any]]
    hints: List[str]
    time_complexity: str
    space_complexity: str


class CodingProblemGenerator:
    """Generate coding interview problems using AI"""
    
    def __init__(self, api_key: str, model_name: str = "deepseek-chat"):
        """Initialize generator"""
        self.api_key = api_key
        self.llm = ChatOpenAI(
            model_name=model_name,
            temperature=0.8,
            max_tokens=2000,
            streaming=False,
            base_url="https://api.deepseek.com/v1",
            api_key=api_key
        )
        self.output_parser = JsonOutputParser()
    
    def generate_problem(self, difficulty: str) -> Dict[str, Any]:
        """Generate a coding problem based on difficulty level"""
        
        difficulty_descriptions = {
            "easy": """
                Generate an EASY level coding problem:
                - Basic array/string manipulation
                - Simple algorithms (sorting, searching)
                - Time complexity: O(n) or O(n log n)
                - Can be solved in 15-20 minutes
                - Examples: Two Sum, Reverse String, Valid Parentheses, FizzBuzz
            """,
            "medium": """
                Generate a MEDIUM level coding problem:
                - Requires understanding of data structures (trees, graphs, heaps)
                - Dynamic programming or recursion
                - Time complexity: O(n log n) to O(n²)
                - Can be solved in 25-35 minutes
                - Examples: LRU Cache, Merge Intervals, Word Break, Course Schedule
            """,
            "hard": """
                Generate a HARD level coding problem:
                - Complex algorithms and optimizations
                - Advanced data structures (tries, segment trees, union-find)
                - Multiple constraints to consider
                - Time complexity: O(n²) or higher, requires optimization
                - Can be solved in 40-50 minutes
                - Examples: Regular Expression Matching, Trapping Rain Water, Alien Dictionary
            """
        }
        
        prompt = ChatPromptTemplate.from_messages([
            SystemMessage(content="""You are an expert coding interview problem generator. 
Generate high-quality, realistic coding interview problems that test algorithmic thinking and coding skills.

Your response MUST be a valid JSON object with the following structure:
{
    "title": "Problem Title",
    "description": "Detailed problem description with examples",
    "difficulty": "easy|medium|hard",
    "examples": [
        {
            "input": "input description",
            "output": "expected output",
            "explanation": "explanation of the example"
        }
    ],
    "constraints": ["constraint1", "constraint2"],
    "starter_code": {
        "python": "def solution(args):\n    # Your code here\n    pass",
        "javascript": "function solution(args) {\n    // Your code here\n}",
        "java": "public class Solution {\n    public ReturnType solution(Args args) {\n        // Your code here\n    }\n}",
        "cpp": "class Solution {\npublic:\n    ReturnType solution(Args args) {\n        // Your code here\n    }\n};"
    },
    "test_cases": [
        {"input": "test input", "output": "expected output"}
    ],
    "hints": ["hint1", "hint2", "hint3"],
    "time_complexity": "Expected time complexity",
    "space_complexity": "Expected space complexity"
}

Ensure the problem is:
1. Clear and unambiguous
2. Has well-defined inputs and outputs
3. Includes edge cases
4. Has multiple valid approaches
5. Is appropriate for the difficulty level"""),
            HumanMessage(content=f"""Generate a {difficulty.upper()} level coding problem.

{difficulty_descriptions.get(difficulty, difficulty_descriptions['medium'])}

Requirements:
1. Create a unique, interesting problem
2. Include at least 2-3 examples
3. List all important constraints
4. Provide starter code in Python, JavaScript, Java, and C++
5. Include 3-5 test cases (including edge cases)
6. Provide 2-3 progressive hints
7. Specify expected time and space complexity

Return ONLY the JSON object, no additional text.""")
        ])
        
        try:
            chain = prompt | self.llm | self.output_parser
            result = chain.invoke({})
            
            # Add a unique ID
            import uuid
            result["id"] = str(uuid.uuid4())
            
            logger.info(f"Generated coding problem: {result.get('title', 'Unknown')}")
            return result
            
        except Exception as e:
            logger.error(f"Error generating problem: {e}")
            # Return a fallback problem
            return self._get_fallback_problem(difficulty)
    
    def _get_fallback_problem(self, difficulty: str) -> Dict[str, Any]:
        """Return a fallback problem if generation fails"""
        import uuid
        
        fallbacks = {
            "easy": {
                "id": str(uuid.uuid4()),
                "title": "Two Sum",
                "description": "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.",
                "difficulty": "easy",
                "examples": [
                    {"input": "nums = [2,7,11,15], target = 9", "output": "[0,1]", "explanation": "Because nums[0] + nums[1] == 9, we return [0, 1]."},
                    {"input": "nums = [3,2,4], target = 6", "output": "[1,2]", "explanation": "Because nums[1] + nums[2] == 6, we return [1, 2]."}
                ],
                "constraints": ["2 <= nums.length <= 10^4", "-10^9 <= nums[i] <= 10^9", "-10^9 <= target <= 10^9", "Only one valid answer exists."],
                "starter_code": {
                    "python": "class Solution:\n    def twoSum(self, nums: List[int], target: int) -> List[int]:\n        # Your code here\n        pass",
                    "javascript": "/**\n * @param {number[]} nums\n * @param {number} target\n * @return {number[]}\n */\nvar twoSum = function(nums, target) {\n    // Your code here\n};",
                    "java": "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Your code here\n        return new int[0];\n    }\n}",
                    "cpp": "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Your code here\n        return {};\n    }\n};"
                },
                "test_cases": [
                    {"input": "[2,7,11,15], 9", "output": "[0,1]"},
                    {"input": "[3,2,4], 6", "output": "[1,2]"},
                    {"input": "[3,3], 6", "output": "[0,1]"}
                ],
                "hints": ["Consider using a hash map to store values you've seen", "For each number, check if target - current exists in the map"],
                "time_complexity": "O(n)",
                "space_complexity": "O(n)"
            },
            "medium": {
                "id": str(uuid.uuid4()),
                "title": "LRU Cache",
                "description": "Design a data structure that follows the constraints of a Least Recently Used (LRU) cache.\n\nImplement the LRUCache class:\n- LRUCache(int capacity) Initialize the LRU cache with positive size capacity.\n- int get(int key) Return the value of the key if the key exists, otherwise return -1.\n- void put(int key, int value) Update the value of the key if the key exists. Otherwise, add the key-value pair to the cache. If the number of keys exceeds the capacity from this operation, evict the least recently used key.",
                "difficulty": "medium",
                "examples": [
                    {"input": '["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get"]\n[[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]]', "output": '[null, null, null, 1, null, -1, null, -1, 3, 4]', "explanation": "LRUCache lRUCache = new LRUCache(2);\nlRUCache.put(1, 1); // cache is {1=1}\nlRUCache.put(2, 2); // cache is {1=1, 2=2}\nlRUCache.get(1);    // return 1\nlRUCache.put(3, 3); // LRU key was 2, evicts key 2, cache is {1=1, 3=3}\nlRUCache.get(2);    // returns -1 (not found)\nlRUCache.put(4, 4); // LRU key was 1, evicts key 1, cache is {4=4, 3=3}\nlRUCache.get(1);    // return -1 (not found)\nlRUCache.get(3);    // return 3\nlRUCache.get(4);    // return 4"}
                ],
                "constraints": ["1 <= capacity <= 3000", "0 <= key <= 10^4", "0 <= value <= 10^5", "At most 2 * 10^5 calls will be made to get and put."],
                "starter_code": {
                    "python": "class LRUCache:\n\n    def __init__(self, capacity: int):\n        # Your code here\n        pass\n\n    def get(self, key: int) -> int:\n        # Your code here\n        pass\n\n    def put(self, key: int, value: int) -> None:\n        # Your code here\n        pass",
                    "javascript": "/**\n * @param {number} capacity\n */\nvar LRUCache = function(capacity) {\n    // Your code here\n};\n\n/** \n * @param {number} key\n * @return {number}\n */\nLRUCache.prototype.get = function(key) {\n    // Your code here\n};\n\n/** \n * @param {number} key \n * @param {number} value\n * @return {void}\n */\nLRUCache.prototype.put = function(key, value) {\n    // Your code here\n};",
                    "java": "class LRUCache {\n    public LRUCache(int capacity) {\n        // Your code here\n    }\n    \n    public int get(int key) {\n        // Your code here\n        return -1;\n    }\n    \n    public void put(int key, int value) {\n        // Your code here\n    }\n}",
                    "cpp": "class LRUCache {\npublic:\n    LRUCache(int capacity) {\n        // Your code here\n    }\n    \n    int get(int key) {\n        // Your code here\n        return -1;\n    }\n    \n    void put(int key, int value) {\n        // Your code here\n    }\n};"
                },
                "test_cases": [
                    {"input": "LRUCache(2), put(1,1), put(2,2), get(1)", "output": "1"},
                    {"input": "LRUCache(2), put(1,1), put(2,2), put(3,3), get(2)", "output": "-1"}
                ],
                "hints": ["Use a hash map combined with a doubly linked list", "The hash map provides O(1) access, the linked list maintains order"],
                "time_complexity": "O(1) for get and put",
                "space_complexity": "O(capacity)"
            },
            "hard": {
                "id": str(uuid.uuid4()),
                "title": "Trapping Rain Water",
                "description": "Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.",
                "difficulty": "hard",
                "examples": [
                    {"input": "height = [0,1,0,2,1,0,1,3,2,1,2,1]", "output": "6", "explanation": "The above elevation map is represented by array [0,1,0,2,1,0,1,3,2,1,2,1]. In this case, 6 units of rain water are being trapped."},
                    {"input": "height = [4,2,0,3,2,5]", "output": "9", "explanation": ""}
                ],
                "constraints": ["n == height.length", "1 <= n <= 2 * 10^4", "0 <= height[i] <= 10^5"],
                "starter_code": {
                    "python": "class Solution:\n    def trap(self, height: List[int]) -> int:\n        # Your code here\n        pass",
                    "javascript": "/**\n * @param {number[]} height\n * @return {number}\n */\nvar trap = function(height) {\n    // Your code here\n};",
                    "java": "class Solution {\n    public int trap(int[] height) {\n        // Your code here\n        return 0;\n    }\n}",
                    "cpp": "class Solution {\npublic:\n    int trap(vector<int>& height) {\n        // Your code here\n        return 0;\n    }\n};"
                },
                "test_cases": [
                    {"input": "[0,1,0,2,1,0,1,3,2,1,2,1]", "output": "6"},
                    {"input": "[4,2,0,3,2,5]", "output": "9"},
                    {"input": "[3,0,2,0,4]", "output": "7"}
                ],
                "hints": ["Think about how much water can be trapped at each position", "Water at position i = min(max_left, max_right) - height[i]", "Can you solve it with two pointers for O(1) space?"],
                "time_complexity": "O(n)",
                "space_complexity": "O(1) with two pointers"
            }
        }
        
        return fallbacks.get(difficulty, fallbacks["medium"])


# Singleton instance
_problem_generator: Optional[CodingProblemGenerator] = None


def get_problem_generator(api_key: str) -> CodingProblemGenerator:
    """Get or create singleton problem generator"""
    global _problem_generator
    if _problem_generator is None:
        _problem_generator = CodingProblemGenerator(api_key)
    return _problem_generator
