# 5th Floor Backend - Development Guide

> This file defines project-specific standards, architectural decisions, and collaboration protocols for AI-assisted development using Claude Code agents.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Architectural Decisions](#architectural-decisions)
4. [Domain Model](#domain-model)
5. [Coding Standards](#coding-standards)
6. [Testing Strategy](#testing-strategy)
7. [Agent Collaboration Protocol](#agent-collaboration-protocol)
8. [Context Management](#context-management)
9. [Development Workflow](#development-workflow)
10. [Common Patterns](#common-patterns)
11. [Security Guidelines](#security-guidelines)
12. [Performance Guidelines](#performance-guidelines)

---

## Project Overview

### Project Information

- **Project Name**: 5th Floor Backend
- **Version**: 1.0.0 (MVP)
- **Description**: Backend API for 5th Floor - a mobile app designed for a curated community of business experts with invite-only access, real-time chat, and AI-powered translation
- **Timeline**:
  - December 2024: TestFlight build (~10-20 early users)
  - January 2025: App Store release
- **Repository**: [GitHub](https://github.com/howznguyen/5th-floor-backend)

### Business Context

**5th Floor** is an exclusive mobile platform connecting business experts in a curated community. The system solves:

- **Invite-Only Access**: Controlled growth through invitation codes (Phase 1: Admin-only, Phase 2: User invites)
- **Real-Time Communication**: 1:1 and small group chats with seamless messaging
- **AI Translation**: In-app chat translation using GPT for global communication
- **Business Networking**: Tag-based business interests (AI, Legal, Finance, etc.)
- **Admin Management**: Simple admin panel for invite management, user viewing, and basic analytics

**Target Users**:
- Business executives and experts (invited only)
- Curated community of high-net-worth individuals
- Global professionals requiring multilingual communication

**Key Success Metrics**:
- Controlled user growth through invite system
- Active daily conversations (1:1 and group chats)
- Translation quality and speed
- User retention rate
- Community engagement by business interest tags

### Key Stakeholders

- **Product Owner**: Yuki Katano
- **Tech Lead**: [@howznguyen](https://github.com/howznguyen)
- **DevOps**: [To be assigned]
- **Mobile Team**: [Flutter/React Native developers]

---

## Technology Stack

### Backend

- **Runtime**: Node.js 18+
- **Language**: TypeScript 5.7+
- **Framework**: NestJS 11.0+
- **Database**: PostgreSQL 15+
- **ORM**: Prisma 6.0+
- **Cache/Queue**: Redis 7+ (Bull/BullMQ for background jobs)
- **Real-Time**: Socket.io / WebSocket (for chat)
- **AI Integration**: OpenAI GPT API (for translation)
- **Email**: [Email service for OTP verification]
- **File Storage**: AWS S3 / CloudFlare R2 (for avatars)

### Infrastructure

- **Containerization**: Docker + Docker Compose
- **CI/CD**: GitHub Actions
- **Monitoring**: [To be configured]
- **Logging**: NestJS Logger

### Development Tools

- **Package Manager**: npm
- **Linting**: ESLint + Prettier
- **Testing**: Jest
- **API Documentation**: Swagger/OpenAPI
- **Git Hooks**: [To be configured]

---

## Architectural Decisions

### Architecture Pattern

This project follows **Clean Architecture** principles with clear separation of concerns across 4 main layers:

```
src/
├── core/                           # Core utilities and shared modules
│   ├── entities/                   # Base entities and value objects
│   └── modules/
│       └── standard-response/      # Standard response formatting
│
├── domain/                         # Business logic layer (framework-agnostic)
│   ├── user-management/            # User, Registration entities
│   ├── invite-system/              # InviteCode entities
│   └── chat/                       # Chat, Message entities
│
├── application/                    # Use cases layer
│   ├── auth/                       # Registration, Login use cases
│   ├── invite/                     # Create/Validate invite codes
│   ├── chat/                       # Send message, translate, group chat
│   └── admin/                      # Admin management use cases
│
└── infra/                          # Infrastructure layer
    ├── http/                       # HTTP controllers, DTOs, routes
    │   ├── controllers/
    │   └── dtos/
    ├── persistence/                # Database implementations
    │   └── prisma/
    │       ├── mapper/             # Domain ↔ Persistence mapping
    │       └── repositories/       # Concrete repository implementations
    ├── websocket/                  # Real-time chat via WebSocket
    ├── ai/                         # OpenAI GPT integration
    ├── email/                      # Email service (OTP)
    ├── queue/                      # Background job processing
    │   └── processors/
    └── cronjob/                    # Scheduled tasks
        └── tasks/
```

### Key Design Principles

1. **Separation of Concerns**: Each layer has a single, well-defined responsibility
2. **Dependency Inversion**: Domain layer doesn't depend on infrastructure
3. **Repository Pattern**: Abstract data access through interfaces (ports)
4. **Mapper Pattern**: Clean separation between domain and persistence models
5. **Standard Response Format**: Consistent API responses with filtering, sorting, pagination
6. **SOLID Principles**: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion

### Data Flow

```
HTTP Request → Controller → Use Case → Repository Port → Repository Implementation → Prisma → Database
            ← DTO        ← Domain    ← Domain Entity   ← Mapper             ← Model  ←
```

### Layer Dependencies

```
[Presentation/HTTP] → [Application] → [Domain] ← [Infrastructure]
                                         ↑
                                      [Core]
```

**Rules**:
- Domain layer must be **framework-agnostic** (no NestJS decorators)
- Infrastructure depends on domain (via ports)
- Domain never depends on infrastructure
- Application orchestrates use cases
- Presentation handles HTTP/WebSocket concerns only

---

## Domain Model

### Core Entities

#### User
- **Purpose**: Represents a registered user in the 5th Floor community
- **Authentication**: Email + Password (hashed)
- **Role**: "ADMIN" | "USER"
- **Username**: Unique identifier for profile
- **Registration**: Multi-step flow with email verification
- **Business Interests**: Many-to-many with BusinessInterest (tags)
- **Profile**: One-to-one with UserProfile (avatar, bio, address)

#### InviteCode
- **Purpose**: Controls invite-only access to the platform
- **Phase 1**: Only ADMIN can create codes (check `role === 'ADMIN'`)
- **Lifecycle**: ACTIVE → USED (single-use) or EXPIRED/REVOKED
- **Tracking**: `maxUses` (default: 1), `currentUses`, `expiresAt`
- **Creator**: Reference to User who created the code

#### EmailVerification
- **Purpose**: OTP-based email verification during registration
- **Code**: 6-digit OTP sent via email
- **Expiration**: Time-limited verification (e.g., 10 minutes)
- **Single-Use**: Marked as `verified` after successful use

#### UserProfile
- **Purpose**: Extended user information
- **Avatar**: Optional profile picture (uploaded to S3/R2)
- **Bio**: User description
- **Address**: User location
- **One-to-One**: Linked to User

#### BusinessInterest
- **Purpose**: Tag-based categorization of business expertise
- **Examples**: AI, Legal, Finance, Real Estate, Healthcare, Technology
- **Slug**: URL-friendly identifier
- **Many-to-Many**: Users can have multiple interests

#### UserBusinessInterest
- **Purpose**: Junction table for User ↔ BusinessInterest many-to-many relationship
- **Tracks**: Which users are interested in which business domains

### Registration Flow

```
Step 1: Enter Invite Code → Validate code (active, not expired, not fully used)
Step 2: Enter Email → Send OTP via email → EmailVerification created
Step 3: Verify OTP → Check code matches and not expired
Step 4: Enter Personal Info → firstName, lastName, username, password
Step 5: Upload Avatar (Optional) → Store in S3/R2
Step 6: Enter Address
Step 7: Select Business Interests → Multiple tags (AI, Legal, Finance, etc.)
Step 8: Complete → User created, InviteCode marked as USED
```

### Relationships

```
User (1:1) ↔ UserProfile
User (M:N) ↔ BusinessInterest (via UserBusinessInterest)
User (1:M) → InviteCode (as creator)
User (M:1) ← InviteCode (via usedInviteCode - which code was used during registration)
User (1:M) → EmailVerification
```

---

## Coding Standards

### TypeScript Guidelines

```typescript
// ✅ Good: Explicit types, clear naming
interface InviteCodeRepository {
  findByCode(code: string): Promise<InviteCode | null>;
  create(data: CreateInviteCodeDto): Promise<InviteCode>;
  markAsUsed(id: string): Promise<void>;
  countUsage(id: string): Promise<number>;
}

export class ValidateInviteCodeUseCase {
  constructor(
    @Inject('INVITE_CODE_REPOSITORY')
    private readonly inviteCodeRepository: InviteCodeRepository,
  ) {}

  async execute(code: string): Promise<boolean> {
    // Validation logic
  }
}

// ❌ Bad: Implicit any, unclear naming
async function checkCode(c) {
  return await db.query(c);
}
```

### NestJS Conventions

```typescript
// ✅ Good: Proper dependency injection
@Injectable()
export class RegisterUserUseCase {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: UserRepository,
    @Inject('INVITE_CODE_REPOSITORY')
    private readonly inviteCodeRepository: InviteCodeRepository,
    @Inject('EMAIL_VERIFICATION_REPOSITORY')
    private readonly emailVerificationRepository: EmailVerificationRepository,
  ) {}

  async execute(dto: RegisterUserDto): Promise<User> {
    // Multi-step registration logic
  }
}

// ✅ Good: Controller with standard response
@Controller('auth')
@ApiTags('Authentication')
export class AuthController {
  constructor(private readonly registerUserUseCase: RegisterUserUseCase) {}

  @Post('register')
  @StandardResponse({
    message: 'User registered successfully',
    type: UserResponseDto,
  })
  async register(@Body() dto: RegisterUserDto) {
    return await this.registerUserUseCase.execute(dto);
  }
}
```

### Naming Conventions

- **Files**: `kebab-case.ts` (e.g., `register-user.use-case.ts`)
- **Classes**: `PascalCase` (e.g., `RegisterUserUseCase`)
- **Interfaces/Ports**: `PascalCase` (e.g., `InviteCodeRepository`)
- **Functions/Methods**: `camelCase` (e.g., `validateInviteCode`)
- **Constants**: `SCREAMING_SNAKE_CASE` (e.g., `OTP_EXPIRATION_MINUTES`)
- **DTOs**: `PascalCase` with suffix (e.g., `RegisterUserDto`, `InviteCodeResponseDto`)
- **Entities**: `PascalCase` (e.g., `User`, `InviteCode`, `BusinessInterest`)

### Error Handling

```typescript
// ✅ Good: Custom domain exceptions
export class InviteCodeInvalidException extends BadRequestException {
  constructor(code: string) {
    super(`Invite code "${code}" is invalid or expired`);
  }
}

export class EmailAlreadyRegisteredException extends ConflictException {
  constructor(email: string) {
    super(`Email ${email} is already registered`);
  }
}

export class OTPExpiredException extends BadRequestException {
  constructor() {
    super('OTP code has expired. Please request a new one');
  }
}

// ✅ Good: Comprehensive error handling in use cases
async execute(code: string): Promise<InviteCode> {
  try {
    const inviteCode = await this.inviteCodeRepository.findByCode(code);

    if (!inviteCode) {
      throw new InviteCodeInvalidException(code);
    }

    if (inviteCode.status !== 'ACTIVE') {
      throw new InviteCodeInvalidException(code);
    }

    if (inviteCode.expiresAt && inviteCode.expiresAt < new Date()) {
      throw new InviteCodeInvalidException(code);
    }

    if (inviteCode.currentUses >= inviteCode.maxUses) {
      throw new InviteCodeInvalidException(code);
    }

    return inviteCode;
  } catch (error) {
    this.logger.error('Failed to validate invite code', { code, error });
    throw error;
  }
}
```

### Mapper Pattern

```typescript
// ✅ Good: Mapper between domain and persistence
export class PrismaInviteCodeMapper {
  static toDomain(prismaInviteCode: PrismaInviteCode): InviteCode {
    return {
      id: prismaInviteCode.id,
      code: prismaInviteCode.code,
      status: prismaInviteCode.status as InviteCodeStatus,
      maxUses: prismaInviteCode.maxUses,
      currentUses: prismaInviteCode.currentUses,
      expiresAt: prismaInviteCode.expiresAt,
      createdById: prismaInviteCode.createdById,
      createdAt: prismaInviteCode.createdAt,
      updatedAt: prismaInviteCode.updatedAt,
    };
  }

  static toPrisma(inviteCode: Partial<InviteCode>): Prisma.InviteCodeCreateInput {
    return {
      code: inviteCode.code,
      status: inviteCode.status || 'ACTIVE',
      maxUses: inviteCode.maxUses || 1,
      currentUses: inviteCode.currentUses || 0,
      expiresAt: inviteCode.expiresAt,
      createdBy: {
        connect: { id: inviteCode.createdById },
      },
    };
  }
}
```

### Code Comments

```typescript
// ✅ Good: Explain WHY, not WHAT
// Phase 1: Only admins can create invite codes
// Check role to determine invite creation permission
const canCreate = user.role === 'ADMIN';

// ✅ Good: Document business rules
// Email verification OTP expires after 10 minutes for security
// Users must verify within this window or request a new code
const OTP_EXPIRATION_MINUTES = 10;

// ❌ Bad: Stating the obvious
// Find invite code by code
const inviteCode = await this.inviteCodeRepository.findByCode(code);
```

---

## Testing Strategy

### Test Coverage Requirements

- **Unit Tests**: 80%+ coverage for business logic (domain, application layers)
- **Integration Tests**: All API endpoints with database operations
- **E2E Tests**: Critical user journeys (registration flow, chat sending, translation)

### Test Structure

```typescript
describe('ValidateInviteCodeUseCase', () => {
  let useCase: ValidateInviteCodeUseCase;
  let mockRepository: jest.Mocked<InviteCodeRepository>;

  beforeEach(() => {
    mockRepository = {
      findByCode: jest.fn(),
      markAsUsed: jest.fn(),
    } as any;
    useCase = new ValidateInviteCodeUseCase(mockRepository);
  });

  describe('execute', () => {
    it('should validate active invite code successfully', async () => {
      // Arrange
      const code = '5THFLOOR-ABC123';
      const mockInviteCode = {
        id: '1',
        code,
        status: 'ACTIVE',
        maxUses: 1,
        currentUses: 0,
        expiresAt: new Date(Date.now() + 86400000), // Tomorrow
      };
      mockRepository.findByCode.mockResolvedValue(mockInviteCode);

      // Act
      const result = await useCase.execute(code);

      // Assert
      expect(result).toBeDefined();
      expect(result.code).toBe(code);
      expect(mockRepository.findByCode).toHaveBeenCalledWith(code);
    });

    it('should throw error for invalid invite code', async () => {
      // Arrange
      const code = 'INVALID-CODE';
      mockRepository.findByCode.mockResolvedValue(null);

      // Act & Assert
      await expect(useCase.execute(code)).rejects.toThrow(InviteCodeInvalidException);
    });

    it('should throw error for expired invite code', async () => {
      // Arrange
      const code = '5THFLOOR-EXPIRED';
      const mockInviteCode = {
        id: '1',
        code,
        status: 'ACTIVE',
        expiresAt: new Date(Date.now() - 86400000), // Yesterday
      };
      mockRepository.findByCode.mockResolvedValue(mockInviteCode);

      // Act & Assert
      await expect(useCase.execute(code)).rejects.toThrow(InviteCodeInvalidException);
    });
  });
});
```

### Testing Best Practices

- Use **Arrange-Act-Assert (AAA)** pattern
- Mock external dependencies (database, OpenAI, email service, S3)
- Test edge cases and error scenarios
- Keep tests fast (<100ms for unit tests)
- Use descriptive test names that explain behavior
- Test domain logic independently of infrastructure

---

## Agent Collaboration Protocol

### Overview

This project uses multiple AI agents that collaborate to deliver features. Each agent has specific expertise and responsibilities, ensuring high-quality code delivery following Clean Architecture principles.

### Available Agents

| Agent                      | Responsibility                            | When to Use                                                  |
| -------------------------- | ----------------------------------------- | ------------------------------------------------------------ |
| **planner-agent**          | Research, planning, architecture design   | Starting new features, refactoring, technical spikes         |
| **clean-architect-agents** | Implement Clean Architecture patterns     | Building domain entities, use cases, repositories, mappers   |
| **database-agent**         | Database design, optimization, migrations | Prisma schema changes, query optimization, data migration    |
| **code-reviewer-agent**    | Code quality assessment, security audit   | After implementation, before PR merge                        |
| **tester-agent**           | Test implementation and validation        | Writing unit/integration tests, validating coverage          |
| **debugger-agent**         | Issue investigation, performance analysis | Bugs, performance issues, error diagnosis                    |
| **infrastructure-agent**   | DevOps, CI/CD, deployment                 | Docker config, Redis setup, queue configuration, deployment  |
| **docs-manager-agent**     | Documentation management                  | Writing/updating docs, API documentation, ADRs               |

### Collaboration Workflow

```mermaid
graph TD
    A[User Request] --> B[planner-agent]
    B --> C{Create Plan}
    C --> D[.agents/plans/YYYYMMDD-feature-plan.md]
    D --> E[Assign Tasks]
    E --> F[clean-architect-agents]
    E --> G[database-agent]
    E --> H[infrastructure-agent]
    F --> I[Implementation]
    G --> I
    H --> I
    I --> J[tester-agent]
    J --> K[code-reviewer-agent]
    K --> L{Approved?}
    L -->|Yes| M[docs-manager-agent]
    L -->|No| I
    M --> N[Complete]
```

### Collaboration Rules

1. **Planning First**: Complex features start with planner-agent creating a detailed plan
2. **Context Sharing**: All agents read from `.agents/` directory for shared context
3. **Plan Reference**: Agents reference the plan file: `.agents/plans/YYYYMMDD-feature-name-plan.md`
4. **Sequential Execution**: Implementation → Testing → Review → Documentation
5. **Context Preservation**: Each agent saves its work context to `.agents/[agent-name]/`
6. **Clean Architecture Compliance**: All implementations must follow layer separation rules

### Agent Communication

Agents communicate through:

1. **Plan Documents** (`.agents/plans/`): Primary source of truth for feature implementation
2. **Shared Knowledge** (`.agents/shared-knowledge/`): Architecture decisions, patterns, standards
3. **Session Logs** (`.agents/sessions/`): Collaboration history and decisions
4. **Project Context** (`.agents/project-context.md`): Overall project information

### Example Collaboration Flow

```markdown
## Feature: Implement User Registration Flow with Invite Code

### Phase 1: Planning (planner-agent)
- Research invite-only registration patterns
- Analyze multi-step registration flow
- Create implementation plan: `.agents/plans/20251125-user-registration-plan.md`
- Assign tasks:
  - database-agent: Schema design for User, InviteCode, EmailVerification
  - clean-architect-agents: domain entities, use cases, repositories
  - infrastructure-agent: Email service setup for OTP

### Phase 2: Database Design (database-agent)
- Design complete schema with all relationships
- Add indexes for email, invite code lookup
- Plan migration strategy
- Saves context to: `.agents/database-agent/20251125-registration-schema.md`

### Phase 3: Implementation (clean-architect-agents)
- **Domain Layer**:
  - Create User entity
  - Create InviteCode entity with validation logic
  - Create EmailVerification entity
  - Saves context to: `.agents/clean-architect-agents/20251125-registration-domain.md`

- **Application Layer**:
  - Create ValidateInviteCodeUseCase
  - Create SendEmailOTPUseCase
  - Create VerifyEmailOTPUseCase
  - Create RegisterUserUseCase (multi-step orchestration)
  - Saves context to: `.agents/clean-architect-agents/20251125-registration-application.md`

- **Infrastructure Layer**:
  - Implement PrismaUserRepository
  - Implement PrismaInviteCodeRepository
  - Implement PrismaEmailVerificationRepository
  - Create all mappers
  - Saves context to: `.agents/clean-architect-agents/20251125-registration-infrastructure.md`

- **Presentation Layer**:
  - Create AuthController with registration endpoints
  - Create DTOs for each step (ValidateInviteDto, SendOTPDto, VerifyOTPDto, RegisterUserDto)
  - Setup Swagger documentation
  - Saves context to: `.agents/clean-architect-agents/20251125-registration-presentation.md`

### Phase 4: Infrastructure Setup (infrastructure-agent)
- Configure email service for OTP
- Setup Redis for OTP caching
- Configure Bull queue for async email sending
- Saves context to: `.agents/infrastructure-agent/20251125-registration-infra.md`

### Phase 5: Testing (tester-agent)
- Unit tests for all use cases
- Integration tests for complete registration flow
- E2E test for end-to-end registration
- Validates 80%+ coverage
- Saves context to: `.agents/tester-agent/20251125-registration-tests.md`

### Phase 6: Review (code-reviewer-agent)
- Checks Clean Architecture compliance
- Validates security (password hashing, OTP expiration)
- Reviews error handling
- Validates standard response format
- Generates review report: `.agents/code-reviewer-agent/reviews/20251125-registration-review.md`

### Phase 7: Documentation (docs-manager-agent)
- Updates API documentation with registration flow
- Creates ADR for multi-step registration approach
- Updates this CLAUDE.md if new patterns introduced
- Saves context to: `.agents/docs-manager-agent/20251125-registration-docs.md`
```

---

## Context Management

### Directory Structure

```
project-root/
├── .agents/                          # Context management root
│   ├── project-context.md            # Project overview and metadata
│   │
│   ├── plans/                        # Feature implementation plans
│   │   ├── 20251125-user-registration-plan.md
│   │   ├── 20251125-chat-system-plan.md
│   │   └── README.md
│   │
│   ├── shared-knowledge/             # Cross-cutting knowledge base
│   │   ├── architecture-decisions.md # ADRs (Architecture Decision Records)
│   │   ├── coding-standards.md       # Project-specific coding rules
│   │   ├── domain-model.md           # Domain model documentation
│   │   ├── error-patterns.md         # Common error handling patterns
│   │   ├── mapper-patterns.md        # Mapper pattern examples
│   │   ├── security-checklist.md     # Security requirements
│   │   └── README.md
│   │
│   ├── sessions/                     # Collaboration session logs
│   │   ├── 20251125-session-1.md
│   │   └── README.md
│   │
│   ├── planner-agent/                # Planner agent context
│   │   ├── research-notes/
│   │   └── README.md
│   │
│   ├── clean-architect-agents/       # Architecture implementation context
│   │   ├── implementations/
│   │   └── README.md
│   │
│   ├── database-agent/               # Database agent context
│   │   ├── migrations/
│   │   ├── optimizations/
│   │   └── README.md
│   │
│   ├── code-reviewer-agent/          # Code review reports
│   │   ├── reviews/
│   │   └── README.md
│   │
│   ├── tester-agent/                 # Testing context
│   │   ├── test-plans/
│   │   └── README.md
│   │
│   ├── debugger-agent/               # Debugging sessions
│   │   ├── investigations/
│   │   └── README.md
│   │
│   ├── infrastructure-agent/         # Infrastructure context
│   │   ├── deployments/
│   │   └── README.md
│   │
│   └── docs-manager-agent/           # Documentation context
│       ├── updates/
│       └── README.md
```

### Context File Naming Convention

```
Format: YYYYMMDD-[feature-name]-[context-type].md

Examples:
- 20251125-user-registration-plan.md
- 20251125-user-registration-domain.md
- 20251125-user-registration-application.md
- 20251125-user-registration-infrastructure.md
- 20251125-user-registration-presentation.md
- 20251125-user-registration-review.md
- 20251125-user-registration-tests.md
```

### Context Metadata

Every context file should include frontmatter:

```markdown
---
title: User Registration Implementation
created: 2025-11-25
agent: clean-architect-agents
status: completed
related-plan: 20251125-user-registration-plan.md
layer: application
dependencies:
  - domain: User, InviteCode, EmailVerification entities
  - infrastructure: PrismaUserRepository, EmailService
  - database-agent: Prisma schema validation
tags: [registration, invite-code, email-verification, multi-step]
---

[Content here]
```

### Context Usage Guidelines

1. **Read Before Write**: Always check `.agents/project-context.md` and related plans before starting work
2. **Reference Plans**: Link to the original plan document in all implementation context files
3. **Update Shared Knowledge**: If you discover new patterns or decisions, update `.agents/shared-knowledge/`
4. **Log Collaboration**: Document significant agent interactions in `.agents/sessions/`
5. **Clean Up**: Archive completed session contexts after feature is merged
6. **Layer-Specific Context**: Tag context files with the layer they affect (domain, application, infrastructure, presentation)

---

## Development Workflow

### 1. Feature Development

```bash
# 1. Create feature branch
git checkout -b feature/user-registration

# 2. Agent creates plan
# planner-agent generates: .agents/plans/20251125-user-registration-plan.md

# 3. Implementation by specialized agents
# database-agent: schema design
# clean-architect-agents: domain → application → infrastructure → presentation

# 4. Generate Prisma client if schema changed
npm run prisma:generate

# 5. Run database migrations if needed
npm run prisma:migrate:dev

# 6. Run tests
npm run test

# 7. Start dev server and test manually
npm run start:dev

# 8. Code review
# code-reviewer-agent analyzes changes

# 9. Create PR
gh pr create --title "Add user registration flow" --body "See plan: .agents/plans/20251125-user-registration-plan.md"
```

### 2. Bug Fixing

```bash
# 1. Create bug fix branch
git checkout -b fix/invite-code-validation

# 2. Investigation
# debugger-agent investigates and logs to: .agents/debugger-agent/investigations/20251125-invite-code-validation.md

# 3. Fix implementation
# Relevant agent implements fix in appropriate layer

# 4. Add regression test
# tester-agent creates test case

# 5. Verify fix
npm run test

# 6. Create PR with investigation reference
```

### 3. Database Migrations

```bash
# 1. Schema changes planned
# database-agent creates migration plan

# 2. Update Prisma schema
# Edit prisma/schema.prisma

# 3. Create migration
npm run prisma:migrate:dev --name add_email_verification

# 4. Test migration in Docker
docker-compose exec postgres psql -U postgres -d 5th-floor -c "\dt"

# 5. Verify in Prisma Studio
npm run prisma:studio

# 6. Save migration context
# database-agent logs to: .agents/database-agent/migrations/20251125-add-email-verification.md
```

### 4. Deployment

```bash
# 1. Build and test
npm run build
npm run test

# 2. Infrastructure preparation
# infrastructure-agent prepares deployment context

# 3. Deploy with Docker
docker-compose up --build app

# 4. Run migrations in production
docker-compose exec app npm run prisma:migrate:deploy

# 5. Monitor
# Check logs, health endpoints
```

---

## Common Patterns

### Repository Pattern

```typescript
// application/invite/ports/invite-code.repository.ts
export interface InviteCodeRepository {
  findByCode(code: string): Promise<InviteCode | null>;
  findById(id: string): Promise<InviteCode | null>;
  create(data: CreateInviteCodeDto): Promise<InviteCode>;
  markAsUsed(id: string): Promise<void>;
  countUsage(id: string): Promise<number>;
  findByCreatorId(userId: string): Promise<InviteCode[]>;
}

// infra/persistence/prisma/repositories/prisma-invite-code.repository.ts
@Injectable()
export class PrismaInviteCodeRepository implements InviteCodeRepository {
  constructor(private prisma: PrismaService) {}

  async findByCode(code: string): Promise<InviteCode | null> {
    const prismaInviteCode = await this.prisma.inviteCode.findUnique({
      where: { code },
      include: { createdBy: true },
    });
    return prismaInviteCode ? PrismaInviteCodeMapper.toDomain(prismaInviteCode) : null;
  }

  async markAsUsed(id: string): Promise<void> {
    await this.prisma.inviteCode.update({
      where: { id },
      data: {
        status: 'USED',
        currentUses: { increment: 1 },
      },
    });
  }
}
```

### Use Case Pattern

```typescript
// application/auth/use-cases/register-user.use-case.ts
@Injectable()
export class RegisterUserUseCase {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: UserRepository,
    @Inject('INVITE_CODE_REPOSITORY')
    private readonly inviteCodeRepository: InviteCodeRepository,
    @Inject('EMAIL_VERIFICATION_REPOSITORY')
    private readonly emailVerificationRepository: EmailVerificationRepository,
    private readonly passwordHashService: PasswordHashService,
  ) {}

  async execute(dto: RegisterUserDto): Promise<User> {
    // 1. Validate invite code was verified in previous step
    const inviteCode = await this.inviteCodeRepository.findByCode(dto.inviteCode);
    if (!inviteCode || inviteCode.status !== 'ACTIVE') {
      throw new InviteCodeInvalidException(dto.inviteCode);
    }

    // 2. Validate email verification
    const emailVerification = await this.emailVerificationRepository.findByEmail(dto.email);
    if (!emailVerification || !emailVerification.verified) {
      throw new EmailNotVerifiedException(dto.email);
    }

    // 3. Check email not already registered
    const existingUser = await this.userRepository.findByEmail(dto.email);
    if (existingUser) {
      throw new EmailAlreadyRegisteredException(dto.email);
    }

    // 4. Check username not taken
    const existingUsername = await this.userRepository.findByUsername(dto.username);
    if (existingUsername) {
      throw new UsernameAlreadyTakenException(dto.username);
    }

    // 5. Hash password
    const hashedPassword = await this.passwordHashService.hash(dto.password);

    // 6. Create user
    const user = await this.userRepository.create({
      email: dto.email,
      username: dto.username,
      password: hashedPassword,
      firstName: dto.firstName,
      lastName: dto.lastName,
      role: 'USER',
      inviteCodeId: inviteCode.id,
    });

    // 7. Create profile if avatar/address provided
    if (dto.avatar || dto.address) {
      await this.userRepository.createProfile(user.id, {
        avatar: dto.avatar,
        address: dto.address,
      });
    }

    // 8. Link business interests
    if (dto.businessInterestIds && dto.businessInterestIds.length > 0) {
      await this.userRepository.linkBusinessInterests(user.id, dto.businessInterestIds);
    }

    // 9. Mark invite code as used
    await this.inviteCodeRepository.markAsUsed(inviteCode.id);

    // 10. Return user
    return user;
  }
}
```

### Mapper Pattern

```typescript
// infra/persistence/prisma/mapper/prisma-user.mapper.ts
export class PrismaUserMapper {
  static toDomain(prismaUser: PrismaUser & { profile?: PrismaUserProfile }): User {
    return {
      id: prismaUser.id,
      email: prismaUser.email,
      username: prismaUser.username,
      firstName: prismaUser.firstName,
      lastName: prismaUser.lastName,
      role: prismaUser.role as UserRole,
      inviteCodeId: prismaUser.inviteCodeId,
      lastLoginAt: prismaUser.lastLoginAt,
      profile: prismaUser.profile ? PrismaUserProfileMapper.toDomain(prismaUser.profile) : undefined,
      createdAt: prismaUser.createdAt,
      updatedAt: prismaUser.updatedAt,
    };
  }

  static toPrisma(user: Partial<User>): Prisma.UserCreateInput {
    return {
      email: user.email,
      username: user.username,
      password: user.password,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role || 'USER',
      usedInviteCode: user.inviteCodeId ? { connect: { id: user.inviteCodeId } } : undefined,
    };
  }
}
```

### Standard Response Format

```typescript
// infra/http/controllers/auth.controller.ts
@Controller('auth')
@ApiTags('Authentication')
export class AuthController {
  constructor(
    private readonly validateInviteCodeUseCase: ValidateInviteCodeUseCase,
    private readonly sendEmailOTPUseCase: SendEmailOTPUseCase,
    private readonly registerUserUseCase: RegisterUserUseCase,
  ) {}

  @Post('validate-invite')
  @StandardResponse({
    message: 'Invite code is valid',
    type: InviteCodeResponseDto,
  })
  @ApiOperation({ summary: 'Step 1: Validate invite code' })
  async validateInvite(@Body() dto: ValidateInviteCodeDto) {
    return await this.validateInviteCodeUseCase.execute(dto.code);
  }

  @Post('send-otp')
  @StandardResponse({
    message: 'OTP sent to email',
  })
  @ApiOperation({ summary: 'Step 2: Send OTP to email' })
  async sendOTP(@Body() dto: SendEmailOTPDto) {
    return await this.sendEmailOTPUseCase.execute(dto.email);
  }

  @Post('register')
  @StandardResponse({
    message: 'User registered successfully',
    type: UserResponseDto,
  })
  @ApiOperation({ summary: 'Step 4-8: Complete registration' })
  async register(@Body() dto: RegisterUserDto) {
    return await this.registerUserUseCase.execute(dto);
  }
}
```

### Queue Processing

```typescript
// infra/queue/processors/email.processor.ts
@Processor('email')
export class EmailProcessor {
  constructor(private readonly emailService: EmailService) {}

  @Process('send-otp')
  async handleSendOTP(job: Job<SendOTPJobData>) {
    const { email, code } = job.data;

    await this.emailService.send({
      to: email,
      subject: '5th Floor - Email Verification Code',
      template: 'otp-verification',
      context: { code, expiresIn: '10 minutes' },
    });
  }

  @Process('send-welcome')
  async handleWelcomeEmail(job: Job<WelcomeEmailJobData>) {
    const { email, firstName } = job.data;

    await this.emailService.send({
      to: email,
      subject: 'Welcome to 5th Floor',
      template: 'welcome',
      context: { firstName },
    });
  }
}

// Usage in use case
await this.queueService.addJob('email', 'send-otp', {
  email: dto.email,
  code: otpCode,
});
```

---

## Security Guidelines

### Authentication & Authorization

- **Authentication**: Email + Password (bcrypt hashed)
- **Session Management**: JWT tokens or session-based auth
- **Authorization**: Role-based (`ADMIN`, `USER`)
- **OTP Security**: 6-digit codes with 10-minute expiration
- **Rate Limiting**: Implement rate limiting on OTP requests and login attempts

```typescript
// ✅ Good: Password hashing with bcrypt
import * as bcrypt from 'bcrypt';

@Injectable()
export class PasswordHashService {
  async hash(password: string): Promise<string> {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
  }

  async compare(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
  }
}

// ✅ Good: OTP generation with expiration
async generateOTP(email: string): Promise<string> {
  const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await this.emailVerificationRepository.create({
    email,
    code,
    expiresAt,
    verified: false,
  });

  return code;
}
```

### Input Validation

```typescript
import { IsString, IsEmail, MinLength, MaxLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterUserDto {
  @ApiProperty({ example: '5THFLOOR-ABC123' })
  @IsString()
  inviteCode: string;

  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'john_doe' })
  @IsString()
  @MinLength(3)
  @MaxLength(30)
  @Matches(/^[a-zA-Z0-9_]+$/, { message: 'Username can only contain letters, numbers, and underscores' })
  username: string;

  @ApiProperty({ example: 'StrongPassword123!' })
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
  })
  password: string;

  @ApiProperty({ example: 'John' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  lastName: string;
}
```

### Sensitive Data

- Never commit secrets, API keys, credentials
- Use environment variables (`.env` file, never committed)
- Redact sensitive data in logs
- Never log passwords or OTP codes

```typescript
// ✅ Good: Environment variables
const databaseUrl = process.env.DATABASE_URL;
const openaiApiKey = process.env.OPENAI_API_KEY;
const emailApiKey = process.env.EMAIL_API_KEY;

// ❌ Bad: Hardcoded secrets
const apiKey = 'sk-1234567890abcdef';
```

---

## Performance Guidelines

### Database Optimization

- **Indexes**: Already defined on frequently queried columns
  - `User.email`, `User.username` (unique indexes)
  - `InviteCode.code`, `InviteCode.status` (indexes)
  - `EmailVerification.email`, `EmailVerification.code` (indexes)
- **Pagination**: Use `StandardRequestDto` for cursor-based pagination
- **Eager Loading**: Use Prisma `include` to avoid N+1 queries
- **Connection Pooling**: Prisma handles connection pooling automatically

```typescript
// ✅ Good: Eager loading to avoid N+1
const users = await this.prisma.user.findMany({
  include: {
    profile: true,
    businessInterests: {
      include: {
        businessInterest: true,
      },
    },
    usedInviteCode: true,
  },
});

// ❌ Bad: N+1 query problem
const users = await this.prisma.user.findMany();
for (const user of users) {
  const profile = await this.prisma.userProfile.findUnique({
    where: { userId: user.id },
  }); // N additional queries!
}
```

### API Performance

```typescript
// ✅ Good: Efficient query with pagination
async findAll(query: StandardRequestDto): Promise<PaginatedResponse<User>> {
  const { page, limit, sort, filter } = query;

  const users = await this.prisma.user.findMany({
    skip: (page - 1) * limit,
    take: limit,
    where: filter,
    orderBy: sort || { lastLoginAt: 'desc' }, // Sort by last login by default
    select: {
      id: true,
      username: true,
      firstName: true,
      lastName: true,
      profile: {
        select: { avatar: true },
      },
      // Only select needed fields
    },
  });

  const total = await this.prisma.user.count({ where: filter });

  return {
    data: users,
    pagination: { page, limit, total },
  };
}
```

### Caching Strategy

```typescript
// Use Redis for caching expensive queries
@Injectable()
export class UserService {
  constructor(
    private redis: Redis,
    private userRepository: UserRepository,
  ) {}

  async findById(id: string): Promise<User | null> {
    const cacheKey = `user:${id}`;

    // Check cache first
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    // Fetch from database
    const user = await this.userRepository.findById(id);

    // Cache for 5 minutes
    if (user) {
      await this.redis.set(cacheKey, JSON.stringify(user), 'EX', 300);
    }

    return user;
  }

  // Invalidate cache on update
  async update(id: string, data: Partial<User>): Promise<User> {
    const updated = await this.userRepository.update(id, data);
    await this.redis.del(`user:${id}`); // Invalidate cache
    return updated;
  }
}
```

---

## Monitoring & Observability

### Logging

```typescript
import { Logger } from '@nestjs/common';

@Injectable()
export class RegisterUserUseCase {
  private readonly logger = new Logger(RegisterUserUseCase.name);

  async execute(dto: RegisterUserDto): Promise<User> {
    this.logger.log(`Starting registration for email: ${dto.email}`);

    try {
      const user = await this.userRepository.create(dto);
      this.logger.log(`User registered successfully: ${user.id}`);
      return user;
    } catch (error) {
      this.logger.error(`Registration failed for ${dto.email}: ${error.message}`, error.stack);
      throw error;
    }
  }
}
```

### Metrics to Track

- API response times (p50, p95, p99)
- Error rates by endpoint
- Database query performance
- Queue processing times
- OTP delivery success rate
- Invite code usage rate
- User registration completion rate (funnel analysis)

---

## Troubleshooting

### Common Issues

1. **Prisma client out of sync**
   ```bash
   npm run prisma:generate
   ```

2. **Database migration errors**
   ```bash
   # Reset database (development only!)
   docker-compose exec postgres psql -U postgres -d 5th-floor -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
   npm run prisma:migrate:deploy
   ```

3. **Redis connection errors**
   - Check Redis container is running: `docker-compose ps`
   - Verify `REDIS_HOST` and `REDIS_PORT` in `.env`

4. **Email service issues**
   - Verify email API key in `.env`
   - Check email service provider status
   - Review email queue logs

5. **OpenAI API errors**
   - Verify `OPENAI_API_KEY` in `.env`
   - Check API quota and rate limits

---

## Resources

### Internal Documentation

- [API Documentation](http://localhost:3000/api/docs) (Swagger)
- [Database Schema](./prisma/schema.prisma)
- [Architecture Decisions](./.agents/shared-knowledge/architecture-decisions.md)
- [Domain Model](./.agents/shared-knowledge/domain-model.md)

### External Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [OpenAI API Documentation](https://platform.openai.com/docs/)
- [Socket.io Documentation](https://socket.io/docs/)

---

## Development Rules

### Code Quality Guidelines

- Don't be too harsh on code linting
- Prioritize functionality and readability over strict style enforcement
- Use reasonable code quality standards that enhance developer productivity
- **Always use try-catch error handling** in use cases and controllers
- Validate inputs at the presentation layer (DTOs with class-validator)
- Keep domain logic in domain layer, not in controllers

### Pre-commit/Push Rules

- Run linting before commit: `npm run lint`
- Run tests before push: `npm run test` (DO NOT ignore failed tests)
- Keep commits focused on actual code changes
- **DO NOT commit confidential information** (.env files, API keys, credentials)
- **NEVER automatically add AI attribution signatures**:
  - ❌ "🤖 Generated with [Claude Code]"
  - ❌ "Co-Authored-By: Claude noreply@anthropic.com"
  - ❌ Any AI tool attribution or signature
- Create clean, professional commit messages without AI references
- Use conventional commit format:
  - `feat: add user registration flow`
  - `feat: add invite code validation`
  - `fix: resolve OTP expiration bug`
  - `refactor: improve mapper pattern`
  - `docs: update API documentation`
  - `test: add unit tests for RegisterUserUseCase`

---

## MVP Scope (Phase 1)

### Core Features for December TestFlight

1. **User Registration (Invite-Only)**
   - ✅ Invite code validation
   - ✅ Email verification with OTP
   - ✅ Multi-step registration form
   - ✅ Business interest tagging

2. **Authentication**
   - Login with email/password
   - JWT-based session management
   - Logout functionality

3. **User Profile**
   - View profile (avatar, bio, business interests)
   - Edit profile
   - Upload/update avatar

4. **1:1 Chat**
   - Send/receive text messages
   - Real-time updates via WebSocket
   - Message history

5. **Group Chat**
   - Create small groups (3-10 members)
   - Send/receive messages in groups
   - Group member list

6. **AI Translation**
   - Detect message language
   - Translate to user's preferred language
   - Toggle translation on/off

7. **Admin Panel (Basic)**
   - Generate invite codes
   - View user list
   - Basic analytics (user count, active users)

### Phase 2 (January+)

- User-generated invite codes (with additional roles or permission system)
- Advanced admin features
- Push notifications
- File/image sharing in chat
- Voice messages
- Read receipts
- Online status indicators

---

## Changelog

### Version 1.0.0 - 2025-11-25

- Initial CLAUDE.md for 5th Floor Backend
- Defined Clean Architecture structure
- Documented domain model (User, InviteCode, EmailVerification, BusinessInterest)
- Established agent collaboration protocol
- Added coding standards and testing guidelines
- Defined mapper pattern usage
- Added security and performance guidelines
- Documented multi-step registration flow
- Defined MVP scope for December TestFlight

---

**Last Updated**: 2025-11-25
**Maintained By**: [@howznguyen](https://github.com/howznguyen)
**Review Frequency**: Monthly or when significant architectural changes occur

<!-- KNOWNS GUIDELINES START -->
# Knowns Project

This project uses **Knowns** for task and documentation management with built-in Claude Code skills.

## Available Skills

Use `/knowns.<skill>` to invoke workflows:

| Skill | Description |
|-------|-------------|
| `/knowns.init` | Initialize session - read docs, understand context |
| `/knowns.task <id>` | Full task workflow - research, plan, implement |
| `/knowns.task.brainstorm` | Explore solutions before implementation |
| `/knowns.task.reopen` | Reopen completed task, add requirements |
| `/knowns.task.extract` | Extract patterns from task to docs |
| `/knowns.doc` | Work with documentation - view, create, update |
| `/knowns.commit` | Commit with proper format |
| `/knowns.research` | Research codebase before coding |

## Getting Started

```bash
# Start a new session
/knowns.init

# Work on a task
/knowns.task <task-id>

# Quick commands
knowns task list --plain
knowns doc list --plain
knowns search "query" --plain
```

## Key Principles

1. **Read docs first** - Understand before implementing
2. **Plan before coding** - Wait for approval
3. **Track time** - Always use timer
4. **Ask when blocked** - Don't guess
<!-- KNOWNS GUIDELINES END -->
