// 测试环境设置
process.env.NODE_ENV = 'test';
process.env.POSTGRES_URL = 'postgres://postgres:postgres@localhost:5432/interview_app_test';
process.env.REDIS_URL = 'redis://localhost:6379';
process.env.AI_SERVICE_URL = 'http://localhost:8000';
process.env.PORT = '4001';
