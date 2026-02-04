export interface Question {
    question: string;
    level: 'easy' | 'medium' | 'hard';
    type: 'behavior' | 'technical' | 'product' | 'system design';
    industry?: string;
    explanation: string;
    examples: string[];
}

export const initialQuestions: Question[] = [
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
            'I approach user research as a continuous process integrated into product development. I start with exploratory research to understand user needs and pain points, using methods like user interviews and ethnographic studies. For validating concepts, I use surveys and A/B testing to gather quantitative data. Usability testing helps identify friction points in existing products. I involve the entire team in research sessions to build empathy and shared understanding. After synthesis, I create artifacts like user personas and journey maps that guide decision-making. I prioritize research questions based on risk and impact, focusing on areas where wrong assumptions could be costly. Regular touchpoints with users throughout development ensure we stay aligned with their needs, and I always close the loop by sharing research findings with the broader organization.'
        ]
    },
    {
        question: 'Design a URL shortening service like bit.ly.',
        level: 'medium',
        type: 'system design',
        industry: 'software',
        explanation: 'This question tests your ability to design a scalable web service. Interviewers want to see your understanding of hashing algorithms, database design, caching strategies, and handling high read/write ratios.',
        examples: [
            'For a URL shortening service, I would use a base62 encoding scheme to generate short URLs from auto-incrementing IDs. The system would have two main components: a write path for creating short URLs and a read path for redirection. For storage, I would use a relational database like PostgreSQL with the schema: id (bigint, primary key), short_code (varchar, unique, indexed), original_url (text), created_at (timestamp), and click_count (bigint). A cache layer with Redis would store popular URL mappings to reduce database load. For scaling, I would use database sharding based on short_code hash ranges. The encoding service would be stateless and horizontally scalable. Analytics would track click counts and geographic data. The system would handle millions of redirects per day with low latency through aggressive caching and CDN integration.',
            'A URL shortener design needs to balance uniqueness, performance, and scalability. I would implement a distributed ID generation system using Twitter Snowflake or a similar approach to avoid collisions. The encoding would use base62 (a-z, A-Z, 0-9) to create 7-character codes from 64-bit integers, providing billions of unique URLs. For the database, I would use a NoSQL store like Cassandra for high write throughput, with the short code as the partition key. A read-through cache with Redis would handle 95%+ of redirect requests. For analytics, I would use a separate write-optimized store like ClickHouse. The service would expose REST APIs for creating short URLs and handle redirects with 301 status codes for SEO. Rate limiting would prevent abuse, and custom aliases would be supported for premium users.'
        ]
    },
    {
        question: 'Tell me about a project that failed. What did you learn from it?',
        level: 'medium',
        type: 'behavior',
        industry: 'general',
        explanation: 'This question assesses your ability to reflect on setbacks, take accountability, and demonstrate growth mindset. Interviewers want to see humility, learning orientation, and resilience.',
        examples: [
            'I led a project to redesign our company website with ambitious goals for improving conversion rates. We spent months on design and development but launched to disappointing results - conversion actually decreased. Upon reflection, I realized we had made decisions based on internal assumptions rather than user research. We hadn\'t validated our design choices with actual users. I learned the critical importance of user-centered design and iterative testing. Now, I always incorporate user feedback loops and A/B testing into projects. I also learned to set up better success metrics and monitoring from day one. The experience made me a more data-driven product manager who validates assumptions before committing significant resources.',
            'Early in my career, I worked on a feature that I was convinced users needed. I pushed for aggressive development without properly validating the concept. After launch, adoption was minimal. The failure taught me the importance of product-market fit and the dangers of falling in love with your own ideas. I learned to use the build-measure-learn loop and to kill features early if they\'re not showing promise. I now spend more time on problem validation before solution development. I also learned to involve stakeholders earlier and communicate more transparently about risks and assumptions. This failure ultimately made me a more effective product manager who balances vision with pragmatism.'
        ]
    },
    {
        question: 'Explain how garbage collection works in JavaScript or another language you know.',
        level: 'medium',
        type: 'technical',
        industry: 'software',
        explanation: 'This question tests your understanding of memory management and language internals. Interviewers want to see knowledge of memory allocation, reference counting, mark-and-sweep algorithms, and performance implications.',
        examples: [
            'JavaScript uses automatic garbage collection through the mark-and-sweep algorithm. The garbage collector periodically identifies which objects are reachable from the root (global object, local variables, closure scopes) and marks them as alive. Objects that aren\'t reachable are considered garbage and their memory is reclaimed. Modern engines like V8 use generational collection: young generation for new objects (frequent, fast collections) and old generation for long-lived objects (less frequent, more thorough collections). V8 also uses incremental marking to avoid long pauses. Memory leaks can still occur through accidental global variables, forgotten timers, or detached DOM nodes. Understanding these mechanics helps write more memory-efficient code and debug performance issues.',
            'Garbage collection automates memory management by reclaiming memory occupied by objects no longer in use. In JavaScript, V8 engine uses a combination of techniques. The main algorithm is mark-and-sweep: starting from roots (global object, execution stack), it traverses references marking reachable objects, then sweeps away unmarked ones. V8 optimizes this with a generational approach - objects are allocated in new space and promoted to old space if they survive collections. New space uses Scavenge algorithm (fast, copies live objects), while old space uses mark-sweep-mark-compact (slower but handles fragmentation). Orinoco is V8\'s newer concurrent collector that reduces pause times. Developers should still be aware of memory patterns: avoiding closures that capture large scopes, cleaning up event listeners, and being careful with global variables to prevent leaks.'
        ]
    },
    {
        question: 'How would you improve the onboarding experience for a SaaS product?',
        level: 'medium',
        type: 'product',
        industry: 'product',
        explanation: 'This question evaluates your product thinking around user activation and retention. Interviewers want to see understanding of user psychology, progressive disclosure, and metrics-driven optimization.',
        examples: [
            'To improve SaaS onboarding, I would start by analyzing current drop-off points in the funnel. Key improvements would include: implementing progressive onboarding that reveals features as users need them rather than overwhelming them upfront; creating contextual tooltips and guided tours for complex features; adding quick wins early in the experience to demonstrate value; personalizing the onboarding flow based on user role and use case; implementing in-app messaging for support instead of forcing users to leave the product; and setting up analytics to track activation metrics like "aha moment" completion. I would also add social proof and success stories to build confidence, and create a checklist of setup tasks with clear progress indicators. A/B testing different approaches would help optimize the flow continuously.',
            'Improving onboarding requires understanding why users churn during setup. I would implement a multi-layered approach: first, reduce friction by allowing social login and minimizing required fields. Second, use welcome surveys to segment users and customize their experience. Third, create interactive tutorials that let users actually use features rather than just watching videos. Fourth, implement empty states that guide users toward their first action. Fifth, set up automated email sequences that trigger based on user behavior to re-engage drop-offs. I would measure success through time-to-value metrics and activation rates. Personalization is key - a developer needs different onboarding than a marketer. I would also create multiple entry points: some users prefer self-serve exploration while others want guided setup. Regular user testing would reveal pain points that analytics might miss.'
        ]
    },
    {
        question: 'Describe a time when you had to influence stakeholders who disagreed with your approach.',
        level: 'hard',
        type: 'behavior',
        industry: 'general',
        explanation: 'This question assesses your stakeholder management and persuasion skills. Interviewers want to see emotional intelligence, negotiation abilities, and how you build consensus.',
        examples: [
            'I was leading a technical migration project where senior engineers wanted to do a big-bang rewrite, while I advocated for an incremental approach. To influence them, I first sought to understand their concerns about technical debt and maintenance burden. I then prepared a detailed analysis showing the risks of big-bang (extended timeline, potential rollback issues) versus incremental (faster value delivery, easier rollback). I proposed a hybrid approach that addressed their technical concerns while managing risk. I set up a proof-of-concept to demonstrate the incremental approach could work. Through data-driven discussions and acknowledging their expertise, I built trust and eventually got buy-in. The incremental approach succeeded, delivering value in months rather than the year the rewrite would have taken.',
            'I needed to convince leadership to invest in accessibility improvements for our product. Initially, they saw it as a nice-to-have with unclear ROI. I gathered data on the market size of users with disabilities, legal requirements in our target markets, and case studies from competitors. I also conducted user research showing accessibility issues affecting all users, not just those with disabilities. I framed the investment as risk mitigation (legal compliance) and market expansion rather than just social responsibility. I proposed starting with high-impact, low-effort improvements to demonstrate value quickly. By speaking their language of business impact and providing a clear roadmap, I secured budget approval. The improvements actually improved SEO and mobile experience for all users, validating the investment.'
        ]
    },
    {
        question: 'Explain the concept of event-driven architecture and its benefits.',
        level: 'medium',
        type: 'technical',
        industry: 'software',
        explanation: 'This question tests your understanding of asynchronous systems and architectural patterns. Interviewers want to see knowledge of message brokers, loose coupling, scalability, and eventual consistency.',
        examples: [
            'Event-driven architecture is a pattern where services communicate through events rather than direct calls. When something significant happens (an event), the service publishes it to a message broker like Kafka or RabbitMQ. Other services subscribe to relevant events and react asynchronously. This creates loose coupling - publishers don\'t need to know about subscribers, and new services can be added without changing existing ones. Benefits include improved scalability (services can process events at their own pace), better resilience (if a service is down, events are queued), and flexibility (easy to add new event consumers). It enables real-time processing and makes systems more maintainable. However, it introduces complexity around event ordering, idempotency, and debugging distributed transactions.',
            'In event-driven architecture, the flow of the application is determined by events - state changes that are published and consumed asynchronously. Services produce events when their state changes (e.g., OrderCreated, PaymentProcessed) and consume events they\'re interested in. This pattern excels at handling high-throughput scenarios and enabling microservices to evolve independently. Key components include event producers, consumers, and a message broker that handles routing and persistence. Benefits include: horizontal scalability by adding more consumers, fault tolerance through message persistence, and organizational agility as teams can work on services independently. Common patterns include event sourcing (storing all state changes as events) and CQRS (separating read and write models). Challenges include handling duplicate events, maintaining event schemas, and ensuring data consistency across services.'
        ]
    },
    {
        question: 'How do you measure the success of a new feature?',
        level: 'medium',
        type: 'product',
        industry: 'product',
        explanation: 'This question evaluates your analytical skills and understanding of product metrics. Interviewers want to see knowledge of KPIs, A/B testing, and connecting features to business outcomes.',
        examples: [
            'Measuring feature success starts with defining clear objectives before launch. I use a framework like HEART (Happiness, Engagement, Adoption, Retention, Task Success) to identify relevant metrics. For each feature, I establish primary metrics (direct impact) and guardrail metrics (ensure we\'re not harming other areas). I set up event tracking to capture user interactions and define success criteria upfront. Post-launch, I run A/B tests when possible to isolate the feature\'s impact. I analyze not just usage but also qualitative feedback through surveys and support tickets. I look at cohort retention to see if the feature improves long-term engagement. Regular reporting to stakeholders includes both quantitative metrics and user quotes. If metrics don\'t meet expectations, I dig into funnel analysis to understand where users drop off and iterate accordingly.',
            'Success measurement begins with the "why" behind the feature. I establish a hypothesis and define what success looks like before writing code. Metrics typically fall into categories: adoption (how many users try it), engagement (how often they use it), and impact (how it affects business goals). I use tools like Amplitude or Mixpanel for behavioral analytics and set up dashboards for real-time monitoring. For significant features, I design experiments with control groups to measure causal impact. Beyond numbers, I gather qualitative feedback through user interviews and in-app surveys. I also monitor secondary effects - a feature might succeed in isolation but cannibalize another feature. Success criteria should be time-bound; some features have immediate impact while others need time for adoption. I present results in context of the original goals, being honest about failures and learnings.'
        ]
    },
    {
        question: 'Design a distributed cache system.',
        level: 'hard',
        type: 'system design',
        industry: 'software',
        explanation: 'This question evaluates your understanding of caching strategies, distributed systems, and consistency models. Interviewers want to see knowledge of eviction policies, cache invalidation, and handling failures.',
        examples: [
            'For a distributed cache, I would design a system with the following components: client SDKs for various languages, cache proxy layer for request routing, and cache nodes organized in clusters. The data model would support key-value storage with optional TTL. For distribution, I\'d use consistent hashing to map keys to nodes, minimizing reorganization when nodes are added or removed. Replication would provide fault tolerance - each key would have primary and replica nodes. Eviction policies would include LRU (Least Recently Used) and LFU (Least Frequently Used) with configurable memory limits. Cache invalidation would support time-based expiration and explicit invalidation via pub/sub. For consistency, I\'d offer eventual consistency by default with options for stronger consistency when needed. The system would handle node failures through automatic failover and rebalancing.',
            'A distributed cache design needs to address scalability, availability, and consistency. The architecture would include: a client library with local in-process cache (L1) and remote distributed cache (L2); a proxy layer handling request routing and load balancing; and cache server nodes using consistent hashing for data distribution. Each node would run an embedded cache engine like Redis. For high availability, data would be replicated across multiple nodes with configurable replication factor. The system would implement various eviction strategies: LRU for general use, TTL for time-sensitive data, and manual invalidation for consistency-critical scenarios. Write policies would include write-through (synchronous), write-behind (asynchronous), and cache-aside (application-managed). Monitoring would track hit rates, latency, and memory usage. The system would handle node failures gracefully, redistributing data and serving from replicas while recovering.'
        ]
    }
];
