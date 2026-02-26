// 初始问题数据 - 从 frontend/src/home/questionsData.ts 迁移
export const seedQuestions = [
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
      'I approach user research systematically, starting with hypothesis formation about user needs and behaviors. I use a mix of qualitative and quantitative methods depending on the research questions. For exploratory research, I conduct user interviews and ethnographic studies to understand context and motivations. For validation, I run usability tests and A/B tests to measure effectiveness. I also analyze existing data like support tickets, analytics, and feedback surveys. I involve cross-functional team members in research to build empathy and shared understanding. I document findings in formats that are easy to share and act upon, like research reports with video clips, personas, or journey maps. The key is connecting research insights to specific product decisions and measuring the impact of those decisions.'
    ]
  },
  {
    question: 'Design a URL shortening service like bit.ly.',
    level: 'medium',
    type: 'system design',
    industry: 'software',
    explanation: 'This question evaluates your ability to design a scalable web service. Interviewers want to see your understanding of hashing, database design, caching, and handling high traffic.',
    examples: [
      'For a URL shortening service, I would use a base62 encoding scheme to convert sequential IDs into short alphanumeric strings. The system would have two main components: a web server to handle HTTP requests and a database to store the mappings. I would use a relational database like PostgreSQL to store the original URL, short code, creation timestamp, and click count. For scaling, I would implement caching with Redis to store frequently accessed URLs. I would also use a load balancer to distribute traffic across multiple application servers. For analytics, I would track click events asynchronously using a message queue. The short URL generation would use a pre-allocated ID range approach to avoid collisions in distributed systems.',
      'A URL shortener design would include an API layer for creating and resolving short URLs. I would use a hash-based approach with collision detection to generate short codes. The database would need to handle high read/write ratios, so I would implement read replicas and use a cache layer. For the hashing algorithm, I could use MD5 or SHA-256 of the original URL combined with a timestamp to ensure uniqueness. I would implement rate limiting to prevent abuse. The service would also include analytics features, tracking clicks by geography, time, and referrer. For high availability, I would deploy across multiple regions with data replication. I would also implement a cleanup mechanism for expired URLs to manage storage.'
    ]
  },
  {
    question: 'Describe a situation where you had to meet a tight deadline. How did you ensure delivery?',
    level: 'easy',
    type: 'behavior',
    industry: 'general',
    explanation: 'This question assesses your time management, prioritization, and ability to work under pressure. Interviewers want to see how you handle constraints and deliver results.',
    examples: [
      'In my previous role, we had a critical client presentation in one week, but the data analysis was behind schedule. I immediately gathered the team to assess what was feasible and identified the minimum viable deliverables. I created a detailed day-by-day plan with clear ownership for each task. I eliminated non-essential meetings and protected the team\'s focus time. I also identified tasks that could be parallelized and assigned them accordingly. I set up daily check-ins to track progress and remove blockers. When we encountered an unexpected data issue, I quickly brought in a specialist from another team to help. We delivered the presentation on time with high quality, and the client was impressed with our insights.',
      'I was leading a project with an immovable deadline due to a regulatory requirement. With three weeks left, we realized we were behind schedule due to unexpected technical complexity. I took immediate action: I prioritized features into must-have and nice-to-have categories, focusing the team on critical path items. I negotiated with stakeholders to defer non-essential requirements to a future release. I implemented daily standups to identify blockers quickly. I also worked with the team to identify areas where we could simplify the implementation without compromising quality. I ensured the team had everything they needed, from clear requirements to technical support. We met the deadline with all must-have features complete, and the delayed features were delivered two weeks later.'
    ]
  },
  {
    question: 'What is the difference between a process and a thread?',
    level: 'easy',
    type: 'technical',
    industry: 'software',
    explanation: 'This question tests your understanding of operating system fundamentals. Interviewers want to see your knowledge of process management, memory allocation, and concurrency.',
    examples: [
      'A process is an independent program in execution with its own memory space, resources, and state. Each process has its own address space, file handles, and system resources. Processes are isolated from each other, so one process cannot directly access another\'s memory. A thread is a unit of execution within a process. Multiple threads share the same memory space and resources of their parent process. Threads are lighter weight than processes and can communicate more easily through shared memory. However, this shared memory requires synchronization to prevent race conditions. Processes provide better isolation and fault tolerance, while threads offer better performance for concurrent tasks within the same application.',
      'Processes and threads are both units of execution, but they differ significantly in resource allocation and isolation. A process is a complete instance of a running program with its own memory space, code, data, and system resources. Creating a process is expensive because it requires allocating new memory and resources. A thread is a lightweight unit of execution that runs within a process. Multiple threads share the same memory space and resources of their parent process, making thread creation and switching faster. Threads can communicate easily through shared variables, but this requires careful synchronization using mutexes, semaphores, or other mechanisms to avoid data races. If a thread crashes, it can bring down the entire process, while a process crash only affects that specific process.'
    ]
  },
  {
    question: 'How would you improve the onboarding experience for new users of a SaaS product?',
    level: 'medium',
    type: 'product',
    industry: 'product',
    explanation: 'This question assesses your product thinking and understanding of user experience. Interviewers want to see how you identify pain points and design solutions to improve user activation and retention.',
    examples: [
      'I would start by analyzing current onboarding data to identify drop-off points and understand where users get stuck. I would conduct user interviews to understand their goals and expectations during onboarding. Based on insights, I would design a progressive onboarding approach that guides users to their "aha moment" quickly. This might include interactive tutorials, contextual tooltips, and sample data to help users see value immediately. I would implement personalization based on user role and use case. I would also create email sequences to re-engage users who don\'t complete onboarding. I would A/B test different approaches and measure impact on activation and retention metrics.',
      'To improve onboarding, I would first map the current user journey and identify friction points. I would implement a welcome survey to understand user goals and customize the onboarding flow accordingly. I would design a checklist of key actions that lead to activation, with clear progress indicators. I would add in-app guidance like tooltips and walkthroughs for complex features. I would also create video tutorials and documentation for different learning styles. I would implement analytics to track completion rates and time-to-value. For users who drop off, I would set up automated email campaigns with helpful resources. I would continuously iterate based on user feedback and behavior data, testing different approaches to optimize the experience.'
    ]
  },
  {
    question: 'Design a rate limiter for an API gateway.',
    level: 'hard',
    type: 'system design',
    industry: 'software',
    explanation: 'This question evaluates your understanding of rate limiting algorithms, distributed systems, and preventing abuse. Interviewers want to see your knowledge of token bucket, leaky bucket, and sliding window algorithms.',
    examples: [
      'For an API rate limiter, I would implement a token bucket algorithm using Redis for distributed state. Each client would have a bucket with a fixed capacity that refills at a constant rate. When a request comes in, the gateway checks if there are available tokens in the bucket. If yes, the request proceeds and a token is consumed. If no, the request is rejected with a 429 status code. I would use Redis with Lua scripts to ensure atomic token consumption operations. I would implement different rate limits for different API tiers and endpoints. I would also add headers to responses indicating remaining quota and reset time. For monitoring, I would track rate limit hits and adjust limits based on system capacity.',
      'A rate limiter design would use a sliding window log algorithm for accurate rate limiting. I would store request timestamps in Redis sorted sets, keyed by client ID. When a request arrives, I would count requests in the current time window and compare against the limit. I would clean up old entries periodically to manage memory. For scalability, I would use consistent hashing to distribute rate limit state across multiple Redis instances. I would implement different strategies: strict limiting for critical endpoints, soft limiting with queuing for less critical ones. I would also implement burst handling to allow short spikes while maintaining long-term limits. The system would provide clear error messages and retry-after headers. I would monitor rate limit effectiveness and false positive rates.'
    ]
  },
  {
    question: 'Tell me about a time when you received constructive criticism. How did you handle it?',
    level: 'easy',
    type: 'behavior',
    industry: 'general',
    explanation: 'This question assesses your ability to receive feedback, self-awareness, and growth mindset. Interviewers want to see how you handle criticism professionally and use it for improvement.',
    examples: [
      'Early in my career, my manager told me that my written communication was too technical for non-technical stakeholders. Initially, I was defensive, but I realized this was valuable feedback. I asked for specific examples and suggestions for improvement. I started studying business writing and practiced simplifying complex concepts. I asked colleagues to review my communications before sending them to broader audiences. I also started putting key points at the beginning of emails and using bullet points for clarity. Over the next few months, my manager noticed the improvement, and I received positive feedback from stakeholders. This experience taught me to view criticism as an opportunity for growth.',
      'During a code review, a senior developer pointed out that my code was difficult to maintain due to tight coupling and lack of documentation. I felt embarrassed but recognized the validity of the feedback. I scheduled a follow-up meeting to understand their specific concerns and learn best practices. I spent time refactoring the code, applying design patterns, and adding comprehensive documentation. I also asked the senior developer to pair program with me on future tasks to learn better practices. This experience improved my code quality significantly and strengthened my relationship with the team. I now proactively seek feedback on my work and view it as essential for professional development.'
    ]
  },
  {
    question: 'Explain how garbage collection works in modern programming languages.',
    level: 'medium',
    type: 'technical',
    industry: 'software',
    explanation: 'This question tests your understanding of memory management. Interviewers want to see your knowledge of garbage collection algorithms, memory leaks, and performance implications.',
    examples: [
      'Garbage collection is automatic memory management that identifies and frees memory no longer in use. Modern languages like Java and JavaScript use generational garbage collection, which divides objects into young and old generations based on their lifespan. New objects are allocated in the young generation and are quickly garbage collected if they become unreachable. Objects that survive multiple collections are promoted to the old generation, which is collected less frequently. Common algorithms include mark-and-sweep, which marks reachable objects and sweeps unmarked ones, and reference counting, which tracks object references. Garbage collection helps prevent memory leaks but can cause performance pauses during collection cycles.',
      'Garbage collection automatically reclaims memory occupied by objects that are no longer reachable from the program. The most common approach is tracing garbage collection, where the collector starts from root references (global variables, stack variables) and marks all reachable objects. Unmarked objects are then collected. Modern implementations use generational collection based on the observation that most objects die young. The heap is divided into generations: young objects are collected frequently using fast copying collectors, while old objects are collected less frequently. Some languages use concurrent or incremental collectors to minimize pause times. Developers can help by nullifying references when objects are no longer needed and avoiding circular references in reference-counted systems.'
    ]
  },
  {
    question: 'How do you decide between building a feature in-house vs using a third-party solution?',
    level: 'medium',
    type: 'product',
    industry: 'product',
    explanation: 'This question assesses your strategic decision-making and understanding of build vs buy trade-offs. Interviewers want to see how you evaluate technical and business factors.',
    examples: [
      'I use a framework that considers core competencies, time to market, cost, and maintenance burden. If the feature is core to our competitive advantage and we have unique requirements, I lean toward building in-house. If it\'s a commodity feature like authentication or payments, I prefer third-party solutions that are proven and compliant. I evaluate total cost of ownership, including development, maintenance, and opportunity cost. I also consider team capacity and whether building would delay more critical features. I assess vendor reliability, API quality, and customization options. The decision should align with long-term product strategy and technical architecture.',
      'My build vs buy decision starts with understanding the strategic importance of the feature. For core differentiators that give us competitive advantage, building makes sense. For standard functionality, buying is usually better. I create a scorecard evaluating factors like development time, maintenance cost, security requirements, and scalability needs. I consider the team\'s expertise - building something outside our skillset carries risk. I evaluate third-party options for their reliability, documentation, and community support. I also consider integration complexity and data privacy requirements. Sometimes a hybrid approach works best: using an open-source solution and customizing it. The key is making a decision that balances short-term speed with long-term sustainability.'
    ]
  },
  {
    question: 'Design a distributed ID generation system.',
    level: 'hard',
    type: 'system design',
    industry: 'software',
    explanation: 'This question evaluates your understanding of distributed systems and unique ID generation at scale. Interviewers want to see your knowledge of UUIDs, Snowflake algorithm, and database sequences.',
    examples: [
      'For distributed ID generation, I would implement a Snowflake-like algorithm that generates 64-bit unique IDs. The ID structure would include: a timestamp (41 bits) for rough ordering, a datacenter ID (5 bits), a machine ID (5 bits), and a sequence number (12 bits) for IDs generated in the same millisecond. This approach generates roughly sorted IDs without coordination between nodes. Each server would be assigned a unique datacenter and machine ID at startup. The timestamp ensures uniqueness over time, while the sequence number handles high throughput. This design generates millions of unique IDs per second per machine with minimal coordination.',
      'A distributed ID system needs to balance uniqueness, ordering, and performance. I would consider several approaches: UUID v4 for simplicity but with random ordering, database sequences for strict ordering but with coordination overhead, or a custom solution like Twitter\'s Snowflake. For high-scale systems, I prefer Snowflake\'s approach: 64-bit IDs with timestamp, worker ID, and sequence components. This provides roughly time-ordered IDs without database coordination. For even better ordering, I might use a variant with more timestamp precision. I would also implement clock skew protection to handle time adjustments. The system would need to handle worker ID assignment, possibly using a coordination service like ZooKeeper or etcd for dynamic assignment.'
    ]
  }
];
