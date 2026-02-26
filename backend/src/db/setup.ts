import { Pool, Client } from 'pg';
import fs from 'fs';
import path from 'path';
import { config } from '../config';
import { QuestionRepository, CreateQuestionRequest } from './questionRepository';

const questionsData: CreateQuestionRequest[] = [
  {
    question: 'Tell me about a time when you had to work with a difficult team member. How did you handle the situation?',
    level: 'easy',
    type: 'behavior',
    industry: 'software',
    explanation: 'This question assesses your interpersonal skills, conflict resolution abilities, and emotional intelligence. Interviewers want to see how you handle challenging team dynamics while maintaining productivity and positive relationships.',
    examples: [
      'In my previous project, I had a team member who consistently missed deadlines and was unresponsive to messages. Instead of escalating immediately, I scheduled a one-on-one to understand their challenges. I discovered they were struggling with a personal issue and overwhelmed with their workload. We collaborated to reprioritize their tasks, and I offered to help with some of my less critical work. This approach not only improved their performance but also strengthened our working relationship, and we successfully delivered the project on time.',
      'I once worked with a colleague who had very different communication styles than me - they were direct and sometimes blunt in meetings, which made team members hesitant to speak up. I pulled them aside privately and shared specific examples of how their approach was impacting the team dynamic. I suggested we try a more collaborative approach where we could all share ideas more freely. They appreciated the feedback and made a conscious effort to adjust their communication style, which led to more open and productive team discussions.'
    ]
  },
  {
    question: 'Explain the concept of RESTful APIs and provide examples of HTTP methods used in them.',
    level: 'medium',
    type: 'technical',
    industry: 'software',
    explanation: 'REST (Representational State Transfer) is an architectural style for designing networked applications. RESTful APIs use HTTP requests to perform CRUD (Create, Read, Update, Delete) operations on resources. The key principles include statelessness, client-server architecture, and uniform interface.',
    examples: [
      'RESTful APIs are based on the concept of resources identified by URLs. For example, an API endpoint like /api/users would represent the users resource. HTTP methods define the action: GET to retrieve data, POST to create new resources, PUT to update existing ones, and DELETE to remove resources. A GET request to /api/users/1 would retrieve the user with ID 1, while a POST to /api/users would create a new user. RESTful APIs typically return data in JSON format and use HTTP status codes to indicate the result of operations.',
      'RESTful APIs leverage HTTP methods for CRUD operations: GET retrieves data (e.g., GET /api/products returns all products), POST creates new resources (e.g., POST /api/products creates a product), PUT updates existing resources (e.g., PUT /api/products/1 updates product with ID 1), and DELETE removes resources (e.g., DELETE /api/products/1 deletes product with ID 1). REST emphasizes statelessness, meaning each request must contain all information needed to process it, and caching for performance optimization. APIs following REST principles are scalable, maintainable, and easy to integrate with various clients.'
    ]
  },
  {
    question: 'How would you design a scalable microservices architecture for an e-commerce platform?',
    level: 'hard',
    type: 'system design',
    industry: 'software',
    explanation: 'This question evaluates your ability to design complex distributed systems. Interviewers look for understanding of microservices patterns, scalability strategies, database design, caching, load balancing, and overall system architecture principles.',
    examples: [
      'For an e-commerce platform, I would start by decomposing the system into bounded contexts: user service, product catalog, order management, payment processing, inventory, and recommendation services. Each service would be independently deployable and communicate via REST or gRPC. I would use an API gateway to route requests and handle authentication. For data storage, I would use a mix of relational databases for transactions (PostgreSQL) and NoSQL for product catalog (MongoDB). Caching with Redis would improve performance for frequently accessed data. Message queues like Kafka would handle asynchronous processing for order fulfillment. The system would be deployed on Kubernetes for container orchestration, with auto-scaling based on load. Monitoring would be implemented using Prometheus and Grafana.',
      'A scalable e-commerce architecture would begin with identifying core business domains and creating independent services. Services like user management, product search, cart, checkout, and payment would each have their own databases and APIs. Event-driven architecture using RabbitMQ or Kafka would enable services to communicate asynchronously. For scaling, I would implement horizontal scaling with load balancers like NGINX. A distributed cache layer with Redis would reduce database load. For the database layer, I would use sharding for large datasets and read replicas for scaling read operations. The system would include circuit breakers to prevent cascading failures. Frontend would be served via CDN. Security would include OAuth2 for authentication and rate limiting to prevent abuse. Infrastructure-as-Code tools like Terraform would manage deployments across multiple availability zones.'
    ]
  },
  {
    question: 'Describe a product you recently used that you think is well-designed. What makes it stand out?',
    level: 'easy',
    type: 'product',
    industry: 'product',
    explanation: 'This question evaluates your product sense, ability to analyze user experience, and understanding of what makes a product successful. Interviewers want to see if you can articulate design principles and identify what creates value for users.',
    examples: [
      'I recently used Notion and was impressed by its well-designed interface. What stood out was its extreme flexibility and intuitive organization. The database feature allows users to create custom views - tables, boards, calendars - all from the same data source. The keyboard shortcuts make navigation incredibly efficient. The collaboration features like real-time editing and comments are seamlessly integrated without feeling cluttered. The design balances power with simplicity - beginners can create basic pages, while power users can build complex workflows. The consistency across platforms (web, mobile, desktop) also makes it easy to transition between devices.',
      'I was really impressed by the Figma mobile app. What makes it stand out is how successfully it brings a complex desktop design tool to mobile without compromising functionality. The touch gestures are intuitive - two-finger taps for zoom, swipe panels for layers. The interface maintains the same familiar structure as the desktop version, making the transition seamless. Collaboration features like commenting and viewing prototypes work beautifully on mobile. The offline mode is particularly well-designed - you can work on files without an internet connection, and changes sync automatically when you reconnect. The attention to detail in interactions, like subtle animations when switching tools, shows thoughtful design that prioritizes user experience.'
    ]
  },
  {
    question: 'How do you prioritize features when working on a product roadmap?',
    level: 'medium',
    type: 'product',
    industry: 'product',
    explanation: 'This question assesses your strategic thinking, understanding of product management frameworks, and ability to make data-informed decisions. Interviewers want to see how you balance user needs, business goals, and technical feasibility.',
    examples: [
      'I use a combination of frameworks to prioritize features. I start by understanding the business objectives and aligning features with those goals. For user-facing features, I use RICE scoring: Reach (how many users it affects), Impact (how much it improves their experience), Confidence (how certain we are about the estimates), and Effort (how much work it requires). I also consider Kano analysis to differentiate between basic needs, performance features, and excitement features. Stakeholder input is important, but I ground decisions in data - user research, analytics, and feedback. I maintain a backlog that regularly gets reassessed based on new information. Communication is key - I make sure the team understands why certain features are prioritized and how they contribute to the overall vision.',
      'My prioritization approach begins with clear goal alignment. I work with stakeholders to define what success looks like for each product cycle. I then use the MoSCoW method as a first pass to categorize features: Must-have, Should-have, Could-have, and Won\'t-have. For more detailed prioritization, I use value vs. effort matrices to identify quick wins and strategic bets. User feedback through surveys, interviews, and support tickets informs which features will have the most impact. I also consider technical debt and infrastructure needs alongside new features. I maintain transparency by sharing the prioritization criteria with the team and stakeholders, and I\'m prepared to adjust as we learn from user testing and market changes.'
    ]
  },
  {
    question: 'Explain the differences between SQL and NoSQL databases and when to use each.',
    level: 'medium',
    type: 'technical',
    industry: 'software',
    explanation: 'This question tests your knowledge of database systems and your ability to choose the right tool for different use cases. Interviewers want to see understanding of data models, scalability, consistency, and trade-offs between different database types.',
    examples: [
      'SQL databases are relational and use structured query language. They enforce ACID properties (Atomicity, Consistency, Isolation, Durability) which makes them ideal for transactional data like banking, e-commerce, and user accounts where data integrity is critical. Examples include MySQL, PostgreSQL, and SQLite. NoSQL databases are non-relational and come in several types: document (MongoDB, CouchDB), key-value (Redis, DynamoDB), column-family (Cassandra), and graph (Neo4j). NoSQL databases excel at scaling horizontally and handling unstructured data. They often sacrifice strong consistency for higher availability and partition tolerance (CAP theorem). NoSQL is good for content management, real-time analytics, IoT, and applications needing rapid iteration. The choice depends on your specific needs: use SQL for complex queries, transactions, and structured data; use NoSQL for scalability, unstructured data, and rapid development.',
      'SQL databases store data in tables with predefined schemas and use SQL for queries. They provide strong consistency and are well-suited for applications with complex relationships between data entities. NoSQL databases have flexible schemas and are designed for horizontal scaling. Document databases like MongoDB store data in JSON-like documents and are great for content management and user profiles. Key-value stores like Redis are excellent for caching and real-time applications. Column-family databases like Cassandra handle massive amounts of data across many servers. Graph databases excel at managing highly connected data like social networks. When choosing, consider if your data has a fixed structure (SQL) or is evolving (NoSQL), if you need ACID compliance (SQL), and how much scaling you anticipate (NoSQL often scales better horizontally).'
    ]
  },
  {
    question: 'Tell me about a time when you had to make a difficult decision with limited information.',
    level: 'medium',
    type: 'behavior',
    industry: 'general',
    explanation: 'This question assesses your decision-making skills under pressure. Interviewers want to see your ability to analyze situations, consider available data, and make confident decisions even when information is incomplete.',
    examples: [
      'In my previous role, our main server went down unexpectedly, and we had limited diagnostic information. The team was debating whether to roll back recent changes or investigate further. I decided to gather quick input from team members about what changes had been made recently, then prioritized the most likely causes. We quickly identified a problematic deployment and rolled it back, restoring service within 45 minutes. Afterward, I implemented better monitoring to provide more context during future incidents.',
      'I faced a situation where a key client was threatening to leave due to performance issues, but we had conflicting data about the root cause. Instead of waiting for a full analysis, I decided to take immediate action: I temporarily allocated additional resources to the client while my team continued investigating. This prevented the client from leaving while we identified and fixed the underlying issue. The quick decision based on partial information helped preserve an important relationship.'
    ]
  },
  {
    question: 'How would you design a real-time chat application for millions of users?',
    level: 'hard',
    type: 'system design',
    industry: 'software',
    explanation: 'This question evaluates your understanding of real-time systems, scalability, and messaging protocols. Interviewers want to see your knowledge of WebSockets, message brokers, database design, and handling concurrent connections.',
    examples: [
      'For a real-time chat app, I would use WebSockets for bidirectional communication between clients and servers. A message broker like Redis Pub/Sub or Kafka would handle routing messages between users. For the database layer, I would use Cassandra for storing chat history due to its ability to handle write-heavy workloads. User presence could be managed with Redis. I would implement sharding based on user IDs to distribute load across servers. For reliability, messages would be persisted before being acknowledged. The system would include rate limiting to prevent abuse. I would use a combination of Node.js or Go for WebSocket servers, and implement connection pooling to handle millions of concurrent connections.',
      'A scalable chat application would use a publish-subscribe architecture. WebSockets would provide the real-time connection, with a fallback to HTTP long polling for browsers that don\'t support WebSockets. A message broker like RabbitMQ would handle message routing. I would design the system with horizontal scalability in mind, using load balancers to distribute connections. The database design would separate user profiles (PostgreSQL) from chat history (MongoDB or Cassandra). I would implement features like read receipts, typing indicators, and message persistence. For handling offline users, I would use push notifications. The system would need to handle message ordering, especially in group chats, and ensure low latency for a good user experience.'
    ]
  },
  {
    question: 'Describe a time when you had to adapt to a significant change in project requirements.',
    level: 'easy',
    type: 'behavior',
    industry: 'general',
    explanation: 'This question assesses your flexibility and resilience. Interviewers want to see how you handle unexpected changes, maintain productivity, and stay positive when plans change.',
    examples: [
      'In my previous project, the client significantly changed the core feature requirements halfway through development. Instead of becoming frustrated, I led a team meeting to understand the new requirements and assess the impact on our timeline. We identified what work could be salvaged and what needed to be scrapped. I communicated the changes clearly to stakeholders and renegotiated the deadline. We adjusted our sprints, reprioritized tasks, and provided regular updates to the client. The project was completed successfully, and the client appreciated our adaptability.',
      'I experienced a major pivot when our product strategy changed direction due to market research showing our initial approach wouldn\'t meet user needs. I quickly learned the new domain, mapped out the revised requirements, and worked with the team to create a new implementation plan. I took responsibility for learning the new technology stack required and shared my knowledge with the team. Through effective communication and a positive attitude, we were able to adapt quickly and deliver a stronger product that better addressed user needs.'
    ]
  },
  {
    question: 'What are the key principles of object-oriented programming?',
    level: 'easy',
    type: 'technical',
    industry: 'software',
    explanation: 'This question tests your fundamental understanding of OOP concepts. Interviewers want to see your grasp of encapsulation, inheritance, polymorphism, and abstraction - the four pillars of object-oriented programming.',
    examples: [
      'The four key principles of OOP are Encapsulation, Inheritance, Polymorphism, and Abstraction. Encapsulation is the bundling of data (attributes) and methods that operate on the data into a single unit (class), restricting access to some components. Inheritance allows a class to inherit properties and methods from another class, promoting code reuse. Polymorphism means the same operation can behave differently for different types - method overloading and overriding are examples. Abstraction focuses on hiding complex implementation details and showing only the essential features of an object, often achieved through interfaces or abstract classes. Together, these principles help create modular, reusable, and maintainable code.',
      'Object-oriented programming is built on core principles that enhance code organization and reusability. Encapsulation keeps data safe by restricting direct access, using getters and setters instead. Inheritance creates a hierarchy where child classes inherit from parent classes, reducing redundancy. Polymorphism allows methods to have the same name but different implementations - for example, a Shape class with a draw() method that works differently for Circle and Square subclasses. Abstraction simplifies complex systems by providing clear interfaces without revealing internal workings. These principles make code more flexible, easier to debug, and better suited for large-scale applications.'
    ]
  },
  {
    question: 'How do you approach user research to inform product decisions?',
    level: 'medium',
    type: 'product',
    industry: 'product',
    explanation: 'This question assesses your understanding of user-centered design and research methodologies. Interviewers want to see how you gather, analyze, and apply user insights to drive product strategy.',
    examples: [
      'My user research approach starts with defining clear objectives - what questions do we need to answer? I then choose appropriate methods based on those goals: interviews for in-depth insights, surveys for broader quantitative data, usability tests to observe interactions, and contextual inquiries to see users in their natural environment. I recruit diverse participants to ensure representative feedback. During research, I take detailed notes and look for patterns and themes. After collecting data, I synthesize findings into actionable insights, often creating personas, journey maps, or affinity diagrams. I then work with stakeholders to prioritize what to address, ensuring research directly influences roadmap decisions. I also iterate on research methods based on what we learn, and maintain feedback loops to validate solutions with users.',
      'User research is foundational to product decisions. I start by clarifying what we need to learn - are we exploring new opportunities, validating ideas, or evaluating existing features? For exploratory research, I conduct one-on-one interviews to understand user pain points and needs. For quantitative data, I use surveys to measure attitudes and behaviors across a larger audience. Usability testing helps me observe how users interact with prototypes or live features. I also analyze user behavior through analytics tools - funnels, drop-off points, feature usage patterns. After gathering data, I organize findings in a structured way - maybe using affinity diagrams or thematic analysis. I then work with the team to translate insights into actionable items. The key is iterating - research shouldn\'t be a one-time activity but an ongoing process throughout the product lifecycle.'
    ]
  },
  {
    question: 'Tell me about a time when you had to resolve a conflict within your team.',
    level: 'medium',
    type: 'behavior',
    industry: 'general',
    explanation: 'This question evaluates your conflict resolution skills and emotional intelligence. Interviewers want to see how you handle disagreements and maintain team harmony while staying focused on goals.',
    examples: [
      'In one project, two team members had conflicting approaches to implementing a feature - one wanted to use a well-established framework, the other wanted to try a newer technology. Tensions rose as deadlines approached. I facilitated a discussion where each presented their case with pros and cons. I helped them see that both approaches had merit depending on the requirements. We agreed to prototype both approaches and test them against our performance criteria. This shifted the conversation from emotional debate to data-driven decision-making. They worked together on the prototypes, and the team chose the solution that best fit our needs. This not only resolved the conflict but also strengthened collaboration between them.',
      'During a critical project phase, disagreements about the project scope were creating tension between the design and engineering teams. Designers wanted more time for polish, engineers wanted to ship quickly. I organized a workshop where both sides shared their priorities and constraints. We documented the core functionality needed for launch and identified what could be improved post-launch. We created a phased roadmap that satisfied everyone - the minimum viable version shipped on time, with planned iterations for enhancements. This demonstrated that conflict resolution isn\'t about compromise but finding solutions that address everyone\'s concerns.'
    ]
  },
  {
    question: 'Design a URL shortening service similar to Bitly.',
    level: 'medium',
    type: 'system design',
    industry: 'software',
    explanation: 'This question tests your system design fundamentals for a common problem. Interviewers want to see your understanding of encoding algorithms, data storage, caching, and handling high traffic.',
    examples: [
      'For a URL shortening service, I would start with the core requirements: generating unique short codes, storing mappings, handling redirects, and tracking analytics. I would use base62 encoding (alphanumeric) to convert IDs to short codes - this gives 62^7 possibilities for 7-character codes. The system would have an API server for creating short URLs and a redirect server. For storage, I would use a relational database like PostgreSQL with the short code as the primary key. I would add a caching layer using Redis for frequently accessed URLs to reduce database load. I would implement rate limiting to prevent abuse. The system would need to handle concurrent requests and ensure uniqueness through ID generation. Analytics could track clicks, geographic data, and referrers. High availability would be achieved through load balancing and multiple database replicas.',
      'A URL shortener needs to be fast, scalable, and highly available. The design would involve encoding (converting URL to short code), storage (mapping between short code and original URL), and redirection. I would implement a distributed ID generator like Twitter\'s Snowflake to create unique IDs, then convert them using base62 or base64 encoding. The system would store mappings in a key-value store or columnar database optimized for high-read throughput. A global load balancer would route traffic to the nearest data center. Redirects would include appropriate HTTP status codes. The architecture would need anti-abuse measures - rate limiting, spam detection, and blacklists. I would also include analytics for tracking click-through rates and user demographics. Overall system design would prioritize read latency since redirects happen far more often than URL creation.'
    ]
  },
  {
    question: 'Explain the concept of microservices architecture and its pros and cons.',
    level: 'medium',
    type: 'technical',
    industry: 'software',
    explanation: 'This question tests your understanding of modern software architecture patterns. Interviewers want to see your knowledge of service-oriented architecture, its benefits, and trade-offs.',
    examples: [
      'Microservices architecture structures an application as a collection of small, independently deployable services, each running in its own process and communicating through lightweight APIs. Each service is organized around business capabilities and can be developed, deployed, and scaled independently. Pros include: independent deployment cycles, technology diversity (teams can choose best tools for their service), fault isolation (one service failing doesn\'t take down the whole app), and scalability (scale only the services that need it). Cons include: distributed system complexity, inter-service communication overhead, challenging debugging across services, and operational complexity (managing many services requires mature DevOps). Microservices work well for large, complex applications with diverse requirements but add overhead for small, simple applications.',
      'Microservices is an architectural approach where applications are broken into smaller, independent services that communicate over well-defined APIs. Unlike monolithic architecture where everything is tightly coupled, microservices are loosely coupled. Key benefits: teams can work independently, each service can use appropriate technology, services can be scaled independently, failures are isolated, and deployment is continuous. Challenges: managing inter-service communication (network issues, latency), ensuring data consistency (no single database ACID), debugging distributed tracing is complex, and you need mature monitoring. Testing is harder because services depend on each other. Microservices require significant operational maturity - automation, CI/CD, monitoring, logging. They\'re best for large teams building complex systems that need to scale rapidly and evolve independently.'
    ]
  },
  {
    question: 'Tell me about a time when you failed or made a significant mistake. How did you handle it?',
    level: 'medium',
    type: 'behavior',
    industry: 'general',
    explanation: 'This question assesses your self-awareness, resilience, and ability to learn from mistakes. Interviewers want to see accountability and growth rather than perfection.',
    examples: [
      'Early in my career, I was responsible for a deployment that resulted in several hours of downtime. I missed a critical configuration step in my checklist. Instead of trying to hide it, I immediately notified my team and manager. I led the post-incident review, documenting exactly what went wrong and why. I took responsibility for creating a more robust deployment process - automated verification tests, additional checklists, and a peer review requirement. I personally developed and tested the new procedures. While the incident was embarrassing, it significantly improved our team\'s deployment practices going forward. My transparency and focus on solutions turned a negative situation into something that strengthened our processes.',
      'I once missed an important deadline because I significantly underestimated the complexity of a feature. When I realized we wouldn\'t make the date, I informed stakeholders immediately rather than waiting until the last minute. I provided a realistic revised timeline and explained the reasons for the delay. I worked extra hours where possible to shorten the delay. Most importantly, I implemented better estimation practices - breaking down work into smaller tasks, involving the team in estimation, and building in buffers. The project launched successfully on the revised schedule. This experience taught me that transparency and proactive communication are crucial when facing challenges, and that investing time in better planning prevents problems downstream.'
    ]
  },
  {
    question: 'What is your approach to technical debt management?',
    level: 'medium',
    type: 'technical',
    industry: 'software',
    explanation: 'This question evaluates your understanding of software maintenance and long-term code health. Interviewers want to see how you balance delivery speed with code quality.',
    examples: [
      'Technical debt is the cost of prioritizing speed over perfect implementation - it\'s not inherently bad, but it needs to be managed. My approach: first, I distinguish between intentional debt (business decision to ship faster) vs unintentional debt (lack of knowledge or poor practices). I track debt through code comments, tickets, or dedicated backlog items. For each debt item, I assess impact: how much does it slow us down, how risky is it, when will it become critical. I allocate time - typically 10-20% of sprint capacity - to addressing technical debt. I prioritize based on the "interest rate" - debt that compounds rapidly gets attention first. Refactoring should happen incrementally alongside new features, not as separate projects. I also ensure there\'s agreement with stakeholders about what debt is acceptable and what needs immediate attention.',
      'Technical debt management requires discipline and clear communication. I start by making debt visible - using code comments with TODOs, tracking in JIRA, or maintaining a tech debt document. Each debt item should include the trade-off reason and remediation estimate. I categorize debt by type: architectural decisions needing revisiting, code smells needing cleanup, tools needing upgrades. For repayment, I favor the "broken window" approach - fix small issues as you encounter them to prevent accumulation. I also allocate dedicated refactoring time in sprints. The key is balancing business needs with technical health - sometimes debt is the right decision, but it should be a conscious choice with a plan to pay it back. I regularly review debt with the team in architecture meetings and discuss priorities with product management.'
    ]
  },
  {
    question: 'How would you design a recommendation system for an e-commerce platform?',
    level: 'hard',
    type: 'system design',
    industry: 'software',
    explanation: 'This question tests your understanding of recommendation algorithms, data pipelines, and system architecture. Interviewers want to see practical knowledge of ML systems and user personalization.',
    examples: [
      'A recommendation system would combine multiple approaches: collaborative filtering (users who liked X also liked Y), content-based filtering (items similar to what you viewed), and hybrid approaches. The architecture would include: data collection (user interactions, item metadata), feature engineering (extracting meaningful features), model training (offline), serving recommendations (online), and tracking metrics. For offline processing, I would use batch processing (Spark or Flink) to train models on historical data. For online serving, I would use pre-computed recommendations stored in Redis or Cassandra for low-latency retrieval. The system would include real-time updates (viewed items immediately influence recommendations). Models would include: matrix factorization for collaborative filtering, gradient-boosted trees for ranking, and possibly deep learning for embeddings. A/B testing would compare different algorithms. I would ensure diversity in recommendations to avoid filter bubbles.',
      'Recommendation systems combine offline model training with online serving. Data sources include user behavior (clicks, purchases, time spent), item features (category, price, brand), and user profiles. Offline pipeline: daily batch jobs process user activity, train models, and generate candidate recommendations. Models could be collaborative filtering (SVD, ALS), content-based (TF-IDF for descriptions), or neural networks (embeddings). The serving layer retrieves candidates, filters inappropriate items, ranks using additional models, and applies business rules (inventory, diversity). Real-time features capture recent behavior. I would implement multi-armed bandits for continuous experimentation. Metrics include click-through rate, conversion, and diversity. The architecture needs high throughput for training and low latency for serving, with caching for popular recommendations.'
    ]
  },
  {
    question: 'What is the difference between synchronous and asynchronous programming?',
    level: 'easy',
    type: 'technical',
    industry: 'software',
    explanation: 'This question tests your understanding of programming paradigms and concurrency models. Interviewers want to see your knowledge of execution models, blocking vs non-blocking operations, and when to use each approach.',
    examples: [
      'Synchronous programming executes tasks sequentially - each operation must complete before the next starts. It\'s straightforward but can waste resources waiting for I/O operations. Asynchronous programming allows multiple tasks to execute independently, without waiting for previous tasks to complete. This is especially useful for I/O-bound operations (network requests, file reading). In async code, when an operation starts, the program can do other work while waiting. Callbacks, promises, and async/await are common patterns. Synchronous code is easier to debug and reason about, while async code can handle more concurrent operations efficiently. The choice depends on the use case: synchronous for simple workflows, asynchronous for performance-critical or I/O-heavy applications.',
      'In synchronous execution, code runs line by line, blocking on long-running operations. This is simple but inefficient for tasks like waiting for database queries or API responses. Asynchronous code uses callbacks, promises, or event loops to handle operations without blocking. When an async operation starts, control returns immediately, allowing other code to execute. When the operation completes, a callback is invoked or a promise resolves. This approach improves responsiveness and resource utilization. Web browsers use async for AJAX requests, and Node.js heavily relies on async for handling many concurrent connections. Async code can be more complex to write and debug, especially with callback hell, but modern syntax like async/await simplifies it. Understanding the difference is crucial for building performant applications.'
    ]
  },
  {
    question: 'How do you measure the success of a product feature?',
    level: 'easy',
    type: 'product',
    industry: 'product',
    explanation: 'This question assesses your understanding of product analytics and metrics. Interviewers want to see how you define success, track relevant metrics, and use data to evaluate feature performance and inform decisions.',
    examples: [
      'I start by defining clear success metrics before launching a feature, aligned with business goals and user needs. For engagement features, I track daily/weekly active users, time spent, and retention. For monetization features, I measure revenue, conversion rates, and average order value. I also track adoption rate - what percentage of users try the feature. Qualitative feedback from user interviews and surveys provides context for the numbers. I compare performance against baseline metrics and goals. A/B testing helps validate if the feature is better than alternatives. I also monitor for negative impacts on other metrics. Success isn\'t just about usage - it\'s about whether the feature solves the intended problem. I regularly review metrics and iterate on the feature based on what we learn.',
      'Feature success depends on both quantitative and qualitative measures. Quantitative metrics include adoption rate, frequency of use, retention, and impact on key business metrics like conversion or revenue. I use funnels to see where users drop off in the feature flow. Qualitative data comes from user feedback, support tickets, and usability studies - does the feature make users\' lives better? I also consider business impact - does it move the needle on strategic goals? I establish benchmarks before launch and set clear KPIs. Post-launch, I analyze how the feature affects user behavior and business outcomes. If a feature has high usage but negative feedback, it might need redesign. If it has low usage but strong positive feedback from power users, it might need better discovery. The goal is to understand both what\'s happening and why, then use that insight to improve the feature or inform future decisions.'
    ]
  },
  {
    question: 'Design a distributed caching system to improve application performance.',
    level: 'hard',
    type: 'system design',
    industry: 'software',
    explanation: 'This question evaluates your understanding of caching strategies, distributed systems, and performance optimization. Interviewers want to see your knowledge of cache eviction policies, consistency models, and handling cache failures.',
    examples: [
      'A distributed caching system would use a cluster of cache servers to store frequently accessed data. I would use a consistent hashing algorithm to distribute keys across servers, minimizing rehashing when servers are added or removed. The cache would support read-through and write-through/write-behind patterns for data consistency. I would implement LRU (Least Recently Used) or LFU (Least Frequently Used) eviction policies to manage memory. For high availability, I would use replication - each key would have multiple replicas across different servers. I would include circuit breakers to prevent cache stampedes and implement request coalescing to handle concurrent cache misses efficiently. I would monitor cache hit ratio and adjust cache size and TTLs (time-to-live) based on access patterns. The cache would be integrated with the application through a client library that handles connection management and failover. Redis or Memcached could serve as the cache backend.',
      'To design a distributed cache, I would start by defining key requirements: scalability, high availability, low latency, and data consistency. The system would use a cluster of nodes with data distribution based on consistent hashing. I would implement tiered caching: local cache on application servers for very hot data, and distributed cache for shared data. For cache invalidation, I would use TTLs and explicit invalidation when data changes. I would include support for cache warming to populate cache with critical data on startup. I would handle cache failures with fallback to the database and automatic recovery. I would use compression to reduce memory usage and network traffic. The system would include monitoring for hit ratio, latency, and throughput. I would also consider security aspects like encryption and access control. For very large datasets, I might use a hybrid approach with in-memory cache for hot data and disk-based storage for less frequently accessed data.'
    ]
  },
  {
    question: 'Tell me about a time when you had to learn a new technology quickly to complete a project.',
    level: 'medium',
    type: 'behavior',
    industry: 'software',
    explanation: 'This question assesses your learning agility, adaptability, and ability to apply new skills under pressure. Interviewers want to see your approach to learning new technologies quickly and effectively.',
    examples: [
      'In my previous role, our team needed to adopt React for a new project, but I had only worked with Vue.js before. With a tight deadline, I created a structured learning plan: I completed an intensive React course over a weekend, built small prototype components, and studied our existing codebase patterns. I paired with team members who had React experience to learn best practices. I prioritized learning the concepts most relevant to our project - hooks, state management, and component lifecycle. Within a week, I was contributing meaningful code. By focusing on practical application rather than theoretical knowledge, I was able to quickly become productive. The project was delivered successfully, and I continued to deepen my React knowledge through ongoing practice and learning.',
      'I faced a situation where our team needed to implement machine learning features using TensorFlow, but none of us had ML experience. I took the initiative to lead the learning effort. I started with introductory courses on ML concepts and TensorFlow fundamentals. I built small proof-of-concept models to understand the workflow. I joined online communities and forums to learn from experts. I created documentation and shared my learnings with the team through internal workshops. We started with simple models and gradually increased complexity. Within a month, we had a working prototype. The key was breaking down the learning into manageable chunks, focusing on practical implementation, and collaborating with the team. We delivered the feature on time, and the experience taught me that with the right approach, even complex technologies can be learned quickly.'
    ]
  }
];

function parseConnectionString(url: string): { host: string; port: number; user: string; password: string; database: string } {
  const match = url.match(/postgres:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)/);
  if (!match) {
    throw new Error('Invalid POSTGRES_URL format');
  }
  return {
    user: match[1],
    password: match[2],
    host: match[3],
    port: parseInt(match[4], 10),
    database: match[5]
  };
}

async function createDatabaseIfNotExists(): Promise<string> {
  const conn = parseConnectionString(config.postgresUrl);
  const targetDb = conn.database;
  
  const adminClient = new Client({
    host: conn.host,
    port: conn.port,
    user: conn.user,
    password: conn.password,
    database: 'postgres'
  });
  
  try {
    await adminClient.connect();
    console.log(`Checking if database "${targetDb}" exists...`);
    
    const result = await adminClient.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [targetDb]
    );
    
    if (result.rows.length === 0) {
      console.log(`Creating database "${targetDb}"...`);
      await adminClient.query(`CREATE DATABASE "${targetDb}"`);
      console.log(`Database "${targetDb}" created successfully!`);
    } else {
      console.log(`Database "${targetDb}" already exists.`);
    }
  } finally {
    await adminClient.end();
  }
  
  return config.postgresUrl;
}

async function setupDatabase() {
  try {
    await createDatabaseIfNotExists();
    
    const pool = new Pool({ connectionString: config.postgresUrl });
    const repo = new QuestionRepository(pool);

    try {
      console.log('\nInitializing database schema...');
      const schemaPath = path.join(__dirname, 'schema.sql');
      const schema = fs.readFileSync(schemaPath, 'utf-8');
      await pool.query(schema);
      console.log('Database schema initialized successfully');

      const count = await repo.count();
      if (count > 0) {
        console.log(`Database already has ${count} questions. Skipping seed.`);
        console.log('\n✅ Database setup completed!');
        process.exit(0);
      }

      console.log(`Seeding ${questionsData.length} questions...`);
      let seeded = 0;
      for (const q of questionsData) {
        await repo.create(q);
        seeded++;
        if (seeded % 5 === 0) {
          console.log(`  ${seeded}/${questionsData.length} questions seeded...`);
        }
      }
      console.log('Questions seeded successfully!');
      console.log('\n✅ Database setup completed!');
      process.exit(0);
    } finally {
      await pool.end();
    }
  } catch (err) {
    console.error('❌ Failed to setup database:', err);
    process.exit(1);
  }
}

setupDatabase();
