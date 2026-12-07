# 🤝 Contributing Guide

Terima kasih atas minat Anda untuk berkontribusi pada Disaster Reporting System!

## 📋 Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [How to Contribute](#how-to-contribute)
3. [Development Setup](#development-setup)
4. [Project Structure](#project-structure)
5. [Coding Standards](#coding-standards)
6. [Commit Guidelines](#commit-guidelines)
7. [Pull Request Process](#pull-request-process)

---

## 📜 Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Focus on constructive feedback
- Help others learn and grow

---

## 🚀 How to Contribute

### Reporting Bugs 🐛

1. Check if bug already reported in [Issues](https://github.com/username/disaster-reporting/issues)
2. Create new issue with:
   - Clear title
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots (if applicable)
   - Environment (browser, OS, etc)

### Suggesting Features 💡

1. Check existing [Feature Requests](https://github.com/username/disaster-reporting/issues?q=label%3Aenhancement)
2. Create new issue with label `enhancement`
3. Describe:
   - Problem it solves
   - Proposed solution
   - Alternative solutions
   - Additional context

### Contributing Code 💻

1. Fork repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

---

## 🔧 Development Setup

### 1. Fork & Clone

```bash
# Fork on GitHub, then clone
git clone https://github.com/YOUR-USERNAME/disaster-reporting.git
cd disaster-reporting

# Add upstream remote
git remote add upstream https://github.com/original-owner/disaster-reporting.git
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment

Copy `.env.local.example` to `.env.local` and fill in values:

```env
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
```

### 4. Run Development Server

```bash
npm run dev
```

### 5. Create Feature Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/bug-description
```

---

## 📁 Project Structure

```
disaster-reporting-system/
├── app/                    # Next.js app directory
│   ├── dashboard/         # Dashboard pages
│   ├── login/            # Auth pages
│   ├── register/
│   ├── reports/          # Report pages
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home page
│   └── globals.css       # Global styles
├── lib/                   # Utilities
│   └── supabase/         # Supabase clients
│       ├── client.ts     # Client-side
│       └── server.ts     # Server-side
├── types/                 # TypeScript types
│   └── supabase.ts       # Database types
├── supabase/              # Database files
│   └── schema.sql        # Database schema
├── middleware.ts          # Next.js middleware
├── next.config.ts         # Next.js config
├── tailwind.config.ts     # Tailwind config
└── tsconfig.json          # TypeScript config
```

---

## 📝 Coding Standards

### TypeScript

```typescript
// ✅ Good
interface Report {
  id: string;
  title: string;
  severity: 'rendah' | 'sedang' | 'tinggi' | 'kritis';
}

// ❌ Avoid
const report: any = { ... };
```

### React Components

```typescript
// ✅ Good - Functional components with TypeScript
interface ReportCardProps {
  report: Report;
  onDelete?: (id: string) => void;
}

export default function ReportCard({ report, onDelete }: ReportCardProps) {
  // Component logic
}

// ❌ Avoid - Class components, props without types
```

### File Naming

- Components: `PascalCase.tsx` (e.g., `ReportCard.tsx`)
- Pages: `kebab-case/page.tsx` (e.g., `dashboard/create/page.tsx`)
- Utilities: `camelCase.ts` (e.g., `formatDate.ts`)
- Types: `camelCase.ts` (e.g., `supabase.ts`)

### Code Style

```typescript
// ✅ Good
const fetchReports = async () => {
  try {
    const { data, error } = await supabase
      .from('reports')
      .select('*');
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching reports:', error);
    throw error;
  }
};

// ❌ Avoid
function fetchReports() {
  supabase.from('reports').select('*').then(data => {
    return data
  })
}
```

### Component Structure

```typescript
'use client'; // If needed

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

// Types/Interfaces
interface Props { ... }

// Component
export default function MyComponent({ prop1, prop2 }: Props) {
  // 1. Hooks
  const [state, setState] = useState();
  const supabase = createClient();

  // 2. useEffect
  useEffect(() => {
    // ...
  }, []);

  // 3. Event handlers
  const handleClick = () => {
    // ...
  };

  // 4. Helper functions
  const formatData = (data: any) => {
    // ...
  };

  // 5. Render
  return (
    <div>
      {/* JSX */}
    </div>
  );
}
```

---

## 📝 Commit Guidelines

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, missing semicolons, etc)
- `refactor`: Code refactoring
- `perf`: Performance improvement
- `test`: Adding tests
- `chore`: Maintenance tasks

### Examples

```bash
# Good commits
git commit -m "feat(reports): add filter by disaster type"
git commit -m "fix(auth): resolve login redirect issue"
git commit -m "docs: update API guide with examples"
git commit -m "refactor(dashboard): extract statistics component"

# Bad commits
git commit -m "fixed stuff"
git commit -m "update"
git commit -m "asdfasdf"
```

### Scope Examples

- `auth` - Authentication related
- `reports` - Reports feature
- `dashboard` - Dashboard
- `comments` - Comments system
- `ui` - UI components
- `api` - API endpoints
- `db` - Database changes

---

## 🔀 Pull Request Process

### Before Submitting PR

1. **Update from upstream**
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Run tests** (when available)
   ```bash
   npm run test
   npm run lint
   ```

3. **Build locally**
   ```bash
   npm run build
   ```

4. **Test manually**
   - Register/login
   - Create report
   - View reports
   - Add comment

### PR Template

Create PR with this structure:

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Changes Made
- Added X feature
- Fixed Y bug
- Updated Z component

## Screenshots (if applicable)
(Add screenshots here)

## Testing
- [ ] Tested locally
- [ ] All existing features still work
- [ ] No console errors

## Related Issues
Closes #123
```

### PR Review Checklist

Your PR should:
- [ ] Follow coding standards
- [ ] Include clear commit messages
- [ ] Update documentation if needed
- [ ] Not break existing features
- [ ] Be focused on single feature/fix

---

## 🧪 Testing Guidelines

### Manual Testing

Test these scenarios:
1. **Authentication**
   - Register new user
   - Login/logout
   - Invalid credentials
   - Session persistence

2. **Reports**
   - Create report with/without image
   - View all reports
   - View single report
   - Filter reports
   - Delete own report

3. **Comments**
   - Add comment
   - View comments
   - Delete own comment

4. **Responsive**
   - Mobile view
   - Tablet view
   - Desktop view

### Future: Automated Tests

```typescript
// Example test structure (to be added)
describe('ReportCard', () => {
  it('should render report title', () => {
    // test
  });
  
  it('should display severity badge', () => {
    // test
  });
});
```

---

## 🎨 UI/UX Guidelines

### Design Principles

1. **Accessibility First**
   - Semantic HTML
   - ARIA labels
   - Keyboard navigation
   - Color contrast

2. **Mobile Responsive**
   - Test on various screen sizes
   - Touch-friendly targets (min 44px)
   - Readable font sizes (min 16px)

3. **Performance**
   - Optimize images
   - Lazy load when possible
   - Minimize bundle size

### Color Palette

```css
/* Primary Colors */
--indigo-600: #4f46e5;  /* Primary actions */
--indigo-700: #4338ca;  /* Hover states */

/* Status Colors */
--green: Success, resolved
--blue: Verified, info
--yellow: Warning, in progress
--red: Error, critical, rejected
--gray: Pending, neutral

/* Severity Colors */
--red: Kritis
--orange: Tinggi
--yellow: Sedang
--green: Rendah
```

---

## 📚 Resources

### Documentation
- [Next.js Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

### Tools
- [React DevTools](https://react.dev/learn/react-developer-tools)
- [Supabase Studio](https://supabase.com/docs/guides/platform/studio)
- [VS Code Extensions](https://code.visualstudio.com/docs/editor/extension-marketplace)
  - ESLint
  - Prettier
  - Tailwind CSS IntelliSense

---

## 🎯 Areas for Contribution

### High Priority
- [ ] Add interactive map (Leaflet/Mapbox)
- [ ] Real-time notifications
- [ ] Advanced search/filter
- [ ] Admin dashboard
- [ ] Email templates customization

### Medium Priority
- [ ] Export reports to PDF
- [ ] User profile pages
- [ ] Report analytics
- [ ] Multi-language support
- [ ] Dark mode

### Low Priority
- [ ] Social media sharing
- [ ] Report history timeline
- [ ] Badges/gamification
- [ ] Public API
- [ ] Mobile app

---

## ❓ Questions?

- Create an [Issue](https://github.com/username/disaster-reporting/issues)
- Join our [Discord](https://discord.gg/xxx) (if available)
- Email: support@disaster-reporting.com

---

## 🙏 Thank You!

Every contribution helps make disaster reporting better for communities worldwide!

**Contributors List**: See [Contributors](https://github.com/username/disaster-reporting/graphs/contributors)
