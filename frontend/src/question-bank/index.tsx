import { useState, useEffect } from 'react';
import { Select, Card, Tag, Button, Spin, message } from 'antd';
import { Filter, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { questionApi, Question } from '../services/questionApi';

export default function QuestionBankPage() {
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [filteredQuestions, setFilteredQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterOptions, setFilterOptions] = useState<{ levels: string[]; types: string[] }>({
    levels: [],
    types: []
  });

  // Fetch questions on mount
  useEffect(() => {
    fetchQuestions();
    fetchFilterOptions();
  }, []);

  // Filter questions when filters change
  useEffect(() => {
    let filtered = [...questions];

    if (selectedLevel !== 'all') {
      filtered = filtered.filter(q => q.level === selectedLevel);
    }

    if (selectedType !== 'all') {
      filtered = filtered.filter(q => q.type === selectedType);
    }

    setFilteredQuestions(filtered);
  }, [selectedLevel, selectedType, questions]);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const data = await questionApi.getQuestions();
      setQuestions(data);
      setFilteredQuestions(data);
    } catch (error) {
      console.error('Error fetching questions:', error);
      message.error('Failed to load questions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchFilterOptions = async () => {
    try {
      const options = await questionApi.getFilterOptions();
      setFilterOptions({
        levels: options.levels,
        types: options.types
      });
    } catch (error) {
      console.error('Error fetching filter options:', error);
      // Fallback to default options if API fails
      setFilterOptions({
        levels: ['easy', 'medium', 'hard'],
        types: ['behavior', 'technical', 'product', 'system design']
      });
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'easy': return 'green';
      case 'medium': return 'gold';
      case 'hard': return 'red';
      default: return 'gray';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'behavior': return 'blue';
      case 'technical': return 'purple';
      case 'product': return 'orange';
      case 'system design': return 'cyan';
      default: return 'gray';
    }
  };

  const levelOptions = [
    { value: 'all', label: 'All Levels' },
    ...filterOptions.levels.map(level => ({
      value: level,
      label: level.charAt(0).toUpperCase() + level.slice(1)
    }))
  ];

  const typeOptions = [
    { value: 'all', label: 'All Types' },
    ...filterOptions.types.map(type => ({
      value: type,
      label: type.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
    }))
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <Button type="text" icon={<ArrowLeft />}>
            <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>Back to Home</Link>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8 text-balance">
            Question Bank
          </h1>

          {/* Filters */}
          <div className="flex flex-wrap gap-4 mb-8">
            <div className="flex items-center gap-2">
              <Filter className="size-5 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">Filter by:</span>
            </div>
            <Select
              placeholder="Select Level"
              value={selectedLevel}
              onChange={setSelectedLevel}
              style={{ width: 150 }}
              options={levelOptions}
            />
            <Select
              placeholder="Select Type"
              value={selectedType}
              onChange={setSelectedType}
              style={{ width: 180 }}
              options={typeOptions}
            />
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center py-20">
              <Spin size="large" />
            </div>
          )}

          {/* Questions Grid */}
          {!loading && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredQuestions.map((question) => (
                <Link key={question.id} to={`/question-bank/${question.id}`} style={{ textDecoration: 'none' }}>
                  <Card className="h-full cursor-pointer hover:shadow-lg transition-shadow duration-200">
                    <div className="flex flex-col gap-4">
                      <div className="flex gap-2 flex-wrap">
                        <Tag color={getLevelColor(question.level)}>{question.level}</Tag>
                        <Tag color={getTypeColor(question.type)}>{question.type}</Tag>
                      </div>
                      <p className="text-foreground leading-relaxed">{question.question}</p>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}

          {!loading && filteredQuestions.length === 0 && (
            <div className="text-center py-20">
              <p className="text-muted-foreground text-lg">No questions found matching your filters.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
