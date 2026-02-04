"""
Code Evaluator for AI Interview Service
Evaluates submitted code for correctness, efficiency, and style
"""

import os
import json
import re
from typing import Dict, List, Optional, Any
from dataclasses import dataclass
from enum import Enum
import logging

from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage
from langchain_core.output_parsers import JsonOutputParser

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class EvaluationStatus(Enum):
    CORRECT = "correct"
    PARTIALLY_CORRECT = "partially_correct"
    INCORRECT = "incorrect"
    ERROR = "error"


@dataclass
class CodeEvaluation:
    status: str
    score: int  # 0-100
    feedback: str
    suggestions: List[str]
    time_complexity_analysis: str
    space_complexity_analysis: str
    code_quality_score: int  # 0-100
    test_results: List[Dict[str, Any]]


class CodeEvaluator:
    """Evaluate coding solutions using AI"""
    
    def __init__(self, api_key: str, model_name: str = "deepseek-chat"):
        """Initialize evaluator"""
        self.api_key = api_key
        self.llm = ChatOpenAI(
            model_name=model_name,
            temperature=0.3,
            max_tokens=2000,
            streaming=False,
            base_url="https://api.deepseek.com/v1",
            api_key=api_key
        )
        self.output_parser = JsonOutputParser()
    
    def evaluate_code(
        self,
        problem: Dict[str, Any],
        code: str,
        language: str,
        user_output: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Evaluate submitted code against the problem
        
        Args:
            problem: The coding problem dictionary
            code: User's submitted code
            language: Programming language used
            user_output: Optional output from running the code
        
        Returns:
            Evaluation result dictionary
        """
        
        prompt = ChatPromptTemplate.from_messages([
            SystemMessage(content="""You are an expert code reviewer and algorithm specialist. 
Your task is to evaluate coding interview solutions comprehensively.

Evaluate the code based on:
1. Correctness - Does it solve the problem? Handle edge cases?
2. Algorithm efficiency - Time and space complexity
3. Code quality - Readability, naming, structure
4. Best practices - Proper use of language features

Your response MUST be a valid JSON object with this structure:
{
    "status": "correct|partially_correct|incorrect|error",
    "score": 85,
    "feedback": "Detailed feedback explaining the evaluation",
    "suggestions": ["specific improvement 1", "specific improvement 2"],
    "time_complexity_analysis": "Analysis of time complexity",
    "space_complexity_analysis": "Analysis of space complexity",
    "code_quality_score": 80,
    "correctness_analysis": "Analysis of correctness",
    "edge_cases_handled": ["edge case 1", "edge case 2"],
    "edge_cases_missed": ["missed edge case 1"]
}

Scoring guidelines:
- 90-100: Excellent solution, optimal complexity, clean code
- 70-89: Good solution, minor improvements possible
- 50-69: Partially correct, needs significant improvements
- 0-49: Incorrect or has major issues"""),
            HumanMessage(content=f"""Please evaluate the following coding solution:

**Problem Title**: {problem.get('title', 'Unknown')}

**Problem Description**:
{problem.get('description', 'No description')}

**Expected Time Complexity**: {problem.get('time_complexity', 'Not specified')}
**Expected Space Complexity**: {problem.get('space_complexity', 'Not specified')}

**Test Cases**:
{json.dumps(problem.get('test_cases', []), indent=2)}

**Submitted Code** ({language}):
```
{code}
```

{f'**User Reported Output**: {user_output}' if user_output else ''}

Please provide a comprehensive evaluation following the JSON format specified.""")
        ])
        
        try:
            chain = prompt | self.llm | self.output_parser
            result = chain.invoke({})
            
            # Ensure all required fields exist
            result.setdefault('status', 'error')
            result.setdefault('score', 0)
            result.setdefault('feedback', 'Evaluation failed')
            result.setdefault('suggestions', [])
            result.setdefault('time_complexity_analysis', 'Not analyzed')
            result.setdefault('space_complexity_analysis', 'Not analyzed')
            result.setdefault('code_quality_score', 0)
            result.setdefault('correctness_analysis', 'Not analyzed')
            result.setdefault('edge_cases_handled', [])
            result.setdefault('edge_cases_missed', [])
            
            logger.info(f"Code evaluation completed: {result['status']} with score {result['score']}")
            return result
            
        except Exception as e:
            logger.error(f"Error evaluating code: {e}")
            return self._get_fallback_evaluation(str(e))
    
    def _get_fallback_evaluation(self, error_message: str) -> Dict[str, Any]:
        """Return a fallback evaluation if AI evaluation fails"""
        return {
            "status": "error",
            "score": 0,
            "feedback": f"Unable to complete evaluation due to an error: {error_message}. Please try again.",
            "suggestions": ["Check your code syntax", "Ensure the code is complete", "Try submitting again"],
            "time_complexity_analysis": "Unable to analyze",
            "space_complexity_analysis": "Unable to analyze",
            "code_quality_score": 0,
            "correctness_analysis": "Unable to analyze due to evaluation error",
            "edge_cases_handled": [],
            "edge_cases_missed": []
        }
    
    def quick_syntax_check(self, code: str, language: str) -> Dict[str, Any]:
        """Perform a quick syntax check without AI"""
        issues = []
        
        # Basic checks for common issues
        if not code or not code.strip():
            issues.append("Code is empty")
        
        if language == "python":
            # Check for common Python issues
            if "def " not in code and "class " not in code:
                issues.append("No function or class definition found")
            
            # Check for proper indentation (basic check)
            lines = code.split('\n')
            for i, line in enumerate(lines, 1):
                if line.strip() and not line.startswith(' ') and not line.startswith('\t'):
                    if i > 1 and lines[i-2].strip().endswith(':'):
                        issues.append(f"Line {i}: Possible indentation issue after colon")
            
            # Try to parse the code
            try:
                compile(code, '<string>', 'exec')
            except SyntaxError as e:
                issues.append(f"Syntax error: {e.msg} at line {e.lineno}")
        
        elif language in ["javascript", "typescript"]:
            # Basic JS checks
            open_braces = code.count('{')
            close_braces = code.count('}')
            open_parens = code.count('(')
            close_parens = code.count(')')
            
            if open_braces != close_braces:
                issues.append(f"Mismatched braces: {open_braces} open, {close_braces} close")
            if open_parens != close_parens:
                issues.append(f"Mismatched parentheses: {open_parens} open, {close_parens} close")
        
        return {
            "valid": len(issues) == 0,
            "issues": issues
        }


# Singleton instance
_code_evaluator: Optional[CodeEvaluator] = None


def get_code_evaluator(api_key: str) -> CodeEvaluator:
    """Get or create singleton code evaluator"""
    global _code_evaluator
    if _code_evaluator is None:
        _code_evaluator = CodeEvaluator(api_key)
    return _code_evaluator
