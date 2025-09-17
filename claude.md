# MIRA Technology Stack Configuration

## Frontend
- **AngularJS 1.6.1**: Legacy frontend framework
- **Moment.js 2.15.1**: Date/time manipulation
- **PDF.js 1.7.354**: PDF rendering
- **Postal.js 2.0.5**: JavaScript messaging
- **React.js 16.2.0**: Modern frontend components
- **Redux 3.7.2**: State management
- **SASS**: CSS preprocessor
- **Squire 1.8.9**: Rich text editor
- **TypeScript 2.7.2**: Type-safe JavaScript
- **Video.js**: Video player for Slide Show viewer (REQ-3.5)

## Backend
- **ASP.NET 4.0**: Web application framework
- **C# Programming Language**: Primary backend language
- **Json.NET 8.0**: JSON serialization
- **.NET Framework 4.5**: Runtime environment
- **XUnit 2.3.1**: Testing framework

## Data & Storage
- **Dapper 1.5**: Micro ORM
- **Redis 2.6+**: Caching layer
- **SqlClient**: Database connectivity
- **SQL Server 2012+**: Primary database
- **Marian FHIR 4.2**: Healthcare data standard

## Development & Deployment
- **GitHub**: Version control
- Testing: XUnit framework
- Build: Likely MSBuild/.NET tooling

## Project Structure
```
MIRA/
├── production/          # Stable, production-ready code
│   ├── backend/         # ASP.NET controllers, models, services
│   ├── frontend/        # AngularJS/React components, services
│   └── shared/          # Common utilities and libraries
├── development/         # Work-in-progress and experimental code
│   ├── backend/         # Backend development and prototypes
│   ├── frontend/        # Frontend development and prototypes
│   ├── shared/          # Shared development utilities
│   └── experiments/     # Proof-of-concept implementations
├── test/                # All testing code and test data
│   ├── unit/            # Unit tests (XUnit for backend)
│   ├── integration/     # Integration tests with OIS
│   └── e2e/             # End-to-end Slide Show workflow tests
├── data/                # Application data and configurations
│   ├── patients/        # Patient data JSON files (PHI)
│   ├── configurations/  # System configuration files
│   └── cache/           # Temporary cache and processed data
├── videos/              # Video assets for Slide Show functionality
│   ├── slideshow/       # Processed videos ready for review
│   └── raw/             # Raw OIS screen captures
├── docs/                # Documentation
│   ├── api/             # API documentation
│   ├── user/            # User guides and manuals
│   └── technical/       # Technical specifications
└── scripts/             # Build and deployment scripts
    ├── build/           # Build automation
    ├── deploy/          # Deployment scripts
    └── maintenance/     # System maintenance utilities
```

## Development Workflow
1. **Development Phase**: Work in `development/` directory
2. **Testing Phase**: Write tests in `test/` directory
3. **Production Phase**: Promote tested code to `production/`

## Commands
```bash
# Backend build and test
dotnet build
dotnet test

# Frontend build (if using modern tooling)
npm run build
npm test
```