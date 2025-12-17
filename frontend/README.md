# Project Management Frontend

A modern Next.js frontend for the multi-tenant project management system.

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (to be added via CLI)
- **State Management**: Zustand
- **GraphQL Client**: Apollo Client
- **Icons**: Lucide React

## Features

### Organization Management
- View all organizations
- Create new organizations
- Switch between organizations
- Update organization settings

### Project Management
- List projects with filtering and search
- Create, edit, and delete projects
- Project statistics dashboard
- Progress tracking

### Task Management
- List view with filtering
- Kanban board with drag-and-drop
- Create, edit, and delete tasks
- Task status updates
- Priority management
- Due date tracking
- Assignee management

### Comments
- Add comments to tasks
- Edit and delete comments
- Real-time updates

## Project Structure

```
frontend/
├── src/
│   ├── app/                      # Next.js App Router pages
│   │   ├── layout.tsx            # Root layout with providers
│   │   ├── page.tsx              # Home page (organization selection)
│   │   └── organizations/
│   │       ├── new/
│   │       │   └── page.tsx      # Create organization page
│   │       └── [slug]/
│   │           ├── layout.tsx    # Organization layout with sidebar
│   │           ├── page.tsx      # Dashboard
│   │           ├── settings/
│   │           │   └── page.tsx  # Organization settings
│   │           └── projects/
│   │               ├── page.tsx  # Projects list
│   │               └── [projectId]/
│   │                   └── page.tsx  # Project detail
│   ├── components/
│   │   ├── layout/               # Layout components
│   │   │   ├── sidebar.tsx
│   │   │   └── header.tsx
│   │   ├── projects/             # Project components
│   │   │   ├── project-card.tsx
│   │   │   ├── project-filters.tsx
│   │   │   ├── create-project-modal.tsx
│   │   │   ├── edit-project-modal.tsx
│   │   │   └── project-statistics-card.tsx
│   │   ├── tasks/                # Task components
│   │   │   ├── task-list.tsx
│   │   │   ├── task-board.tsx
│   │   │   ├── task-card.tsx
│   │   │   ├── create-task-modal.tsx
│   │   │   ├── edit-task-modal.tsx
│   │   │   └── task-detail-modal.tsx
│   │   ├── comments/             # Comment components
│   │   │   ├── comment-form.tsx
│   │   │   └── comment-list.tsx
│   │   └── ui/                   # UI components (shadcn)
│   │       └── toaster.tsx
│   ├── lib/
│   │   ├── utils.ts              # Utility functions
│   │   ├── apollo-client.ts      # Apollo Client setup
│   │   ├── apollo-provider.tsx   # Apollo Provider component
│   │   └── graphql/
│   │       ├── queries.ts        # GraphQL queries
│   │       └── mutations.ts      # GraphQL mutations
│   ├── stores/                   # Zustand stores
│   │   ├── organization-store.ts # Organization state
│   │   └── ui-store.ts           # UI state (modals, toasts)
│   └── types/
│       └── index.ts              # TypeScript type definitions
├── public/                       # Static assets
├── Dockerfile                    # Production Dockerfile
├── Dockerfile.dev               # Development Dockerfile
├── tailwind.config.ts           # Tailwind configuration
├── components.json              # shadcn/ui configuration
└── package.json
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn or pnpm

### Installation

1. Install dependencies:
```bash
cd frontend
npm install
```

2. Add shadcn/ui components:
```bash
# Initialize shadcn/ui (already configured)
npx shadcn-ui@latest init

# Add required components
npx shadcn-ui@latest add button
npx shadcn-ui@latest add input
npx shadcn-ui@latest add textarea
npx shadcn-ui@latest add select
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add dropdown-menu
npx shadcn-ui@latest add toast
npx shadcn-ui@latest add progress
npx shadcn-ui@latest add separator
npx shadcn-ui@latest add tabs
npx shadcn-ui@latest add tooltip
npx shadcn-ui@latest add avatar
npx shadcn-ui@latest add badge
npx shadcn-ui@latest add card
npx shadcn-ui@latest add alert-dialog
```

3. Create environment file:
```bash
cp .env.example .env.local
```

4. Start development server:
```bash
npm run dev
```

### Docker Development

```bash
# From project root
docker-compose -f docker-compose.dev.yml up
```

### Docker Production

```bash
# From project root
docker-compose up --build
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_GRAPHQL_URL` | GraphQL API endpoint | `http://localhost:8000/graphql/` |

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## API Integration

### GraphQL Queries

- `GET_ORGANIZATIONS` - Fetch all organizations
- `GET_ORGANIZATION` - Fetch single organization by slug
- `GET_PROJECTS` - Fetch projects with filters
- `GET_PROJECT` - Fetch project with tasks and statistics
- `GET_TASKS` - Fetch tasks with filters
- `GET_TASK` - Fetch single task with comments
- `GET_TASK_COMMENTS` - Fetch comments for a task

### GraphQL Mutations

- `CREATE_ORGANIZATION` / `UPDATE_ORGANIZATION`
- `CREATE_PROJECT` / `UPDATE_PROJECT` / `DELETE_PROJECT`
- `CREATE_TASK` / `UPDATE_TASK` / `UPDATE_TASK_STATUS` / `DELETE_TASK`
- `CREATE_TASK_COMMENT` / `UPDATE_TASK_COMMENT` / `DELETE_TASK_COMMENT`

## State Management

### Organization Store (Zustand)
- Current organization
- Organization list
- Loading and error states

### UI Store (Zustand)
- Sidebar state
- Modal states
- Toast notifications

## Styling

The application uses Tailwind CSS with:
- CSS variables for theming (dark mode ready)
- Custom animations
- Consistent color palette
- Responsive design

### Custom CSS Classes
- Status badges: `.status-active`, `.status-completed`, `.status-on-hold`, `.status-cancelled`
- Task status: `.task-todo`, `.task-in-progress`, `.task-in-review`, `.task-done`
- Priority: `.priority-low`, `.priority-medium`, `.priority-high`, `.priority-urgent`

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
