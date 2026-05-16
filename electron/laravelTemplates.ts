import { join } from 'path'

export interface LaravelTemplate {
  id: string
  label: string
  category: string
  icon: string
  /** Относительно корня проекта, {{name}} для имени файла */
  relativePath: string
  content: string
  /** Нужно имя класса (PascalCase) */
  requiresClassName: boolean
}

function pascalCase(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9]/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join('')
}

function snakeCase(name: string): string {
  return name
    .replace(/([A-Z])/g, '_$1')
    .replace(/[^a-zA-Z0-9]/g, '_')
    .toLowerCase()
    .replace(/^_/, '')
    .replace(/_+/g, '_')
}

function camelCase(name: string): string {
  const p = pascalCase(name)
  return p.charAt(0).toLowerCase() + p.slice(1)
}

function pluralSnake(name: string): string {
  const s = snakeCase(name)
  if (s.endsWith('s')) return s
  if (s.endsWith('y')) return s.slice(0, -1) + 'ies'
  return s + 's'
}

function migrationTimestamp(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}_${pad(d.getMonth() + 1)}_${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
}

export function applyTemplate(
  template: LaravelTemplate,
  className: string,
  projectRoot: string,
  targetDir?: string
): { filePath: string; content: string } {
  const Class = pascalCase(className)
  const variable = camelCase(className)
  const table = pluralSnake(className)
  const timestamp = migrationTimestamp()

  let content = template.content
    .replace(/\{\{class\}\}/g, Class)
    .replace(/\{\{Class\}\}/g, Class)
    .replace(/\{\{variable\}\}/g, variable)
    .replace(/\{\{table\}\}/g, table)
    .replace(/\{\{timestamp\}\}/g, timestamp)

  let rel = template.relativePath
    .replace(/\{\{class\}\}/g, Class)
    .replace(/\{\{Class\}\}/g, Class)
    .replace(/\{\{variable\}\}/g, variable)
    .replace(/\{\{table\}\}/g, table)
    .replace(/\{\{timestamp\}\}/g, timestamp)
    .replace(/\{\{name\}\}/g, Class)

  if (targetDir) {
    const base = targetDir.replace(projectRoot, '').replace(/^[/\\]/, '')
    if (template.id === 'blade-view') {
      rel = join(base, `${snakeCase(className).replace(/_/g, '-')}.blade.php`)
    } else if (template.id.startsWith('blade-')) {
      rel = join(base, rel.split(/[/\\]/).pop() ?? rel)
    } else {
      rel = join(base, rel.split(/[/\\]/).pop() ?? rel)
    }
  }

  const filePath = join(projectRoot, rel)
  return { filePath, content }
}

export const LARAVEL_TEMPLATES: LaravelTemplate[] = [
  {
    id: 'controller',
    label: 'Контроллер',
    category: 'HTTP',
    icon: '🎮',
    relativePath: 'app/Http/Controllers/{{Class}}Controller.php',
    requiresClassName: true,
    content: `<?php

namespace App\\Http\\Controllers;

use Illuminate\\Http\\Request;

class {{Class}}Controller extends Controller
{
    public function index()
    {
        return view('{{variable}}.index');
    }

    public function create()
    {
        return view('{{variable}}.create');
    }

    public function store(Request $request)
    {
        //
    }

    public function show(string $id)
    {
        return view('{{variable}}.show');
    }

    public function edit(string $id)
    {
        return view('{{variable}}.edit');
    }

    public function update(Request $request, string $id)
    {
        //
    }

    public function destroy(string $id)
    {
        //
    }
}
`
  },
  {
    id: 'model',
    label: 'Модель Eloquent',
    category: 'База данных',
    icon: '🗃',
    relativePath: 'app/Models/{{Class}}.php',
    requiresClassName: true,
    content: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;

class {{Class}} extends Model
{
    use HasFactory;

    protected $fillable = [];
}
`
  },
  {
    id: 'migration',
    label: 'Миграция',
    category: 'База данных',
    icon: '📊',
    relativePath: 'database/migrations/{{timestamp}}_create_{{table}}_table.php',
    requiresClassName: true,
    content: `<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('{{table}}', function (Blueprint $table) {
            $table->id();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('{{table}}');
    }
};
`
  },
  {
    id: 'blade-view',
    label: 'Blade-страница',
    category: 'Представления',
    icon: '📄',
    relativePath: 'resources/views/{{variable}}/index.blade.php',
    requiresClassName: true,
    content: `@extends('layouts.app')

@section('content')
<div class="container py-4">
    <h1>{{Class}}</h1>
    <p>Содержимое страницы.</p>
</div>
@endsection
`
  },
  {
    id: 'blade-component',
    label: 'Blade-компонент',
    category: 'Представления',
    icon: '🧩',
    relativePath: 'resources/views/components/{{variable}}.blade.php',
    requiresClassName: true,
    content: `<div>
    {{-- Компонент {{Class}} --}}
</div>
`
  },
  {
    id: 'middleware',
    label: 'Middleware',
    category: 'HTTP',
    icon: '🔒',
    relativePath: 'app/Http/Middleware/{{Class}}.php',
    requiresClassName: true,
    content: `<?php

namespace App\\Http\\Middleware;

use Closure;
use Illuminate\\Http\\Request;
use Symfony\\Component\\HttpFoundation\\Response;

class {{Class}}
{
    public function handle(Request $request, Closure $next): Response
    {
        return $next($request);
    }
}
`
  },
  {
    id: 'form-request',
    label: 'Form Request',
    category: 'HTTP',
    icon: '📝',
    relativePath: 'app/Http/Requests/{{Class}}Request.php',
    requiresClassName: true,
    content: `<?php

namespace App\\Http\\Requests;

use Illuminate\\Foundation\\Http\\FormRequest;

class {{Class}}Request extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [];
    }
}
`
  },
  {
    id: 'api-resource',
    label: 'API Resource',
    category: 'API',
    icon: '🔌',
    relativePath: 'app/Http/Resources/{{Class}}Resource.php',
    requiresClassName: true,
    content: `<?php

namespace App\\Http\\Resources;

use Illuminate\\Http\\Request;
use Illuminate\\Http\\Resources\\Json\\JsonResource;

class {{Class}}Resource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return parent::toArray($request);
    }
}
`
  },
  {
    id: 'policy',
    label: 'Policy',
    category: 'Авторизация',
    icon: '🛡',
    relativePath: 'app/Policies/{{Class}}Policy.php',
    requiresClassName: true,
    content: `<?php

namespace App\\Policies;

use App\\Models\\{{Class}};
use App\\Models\\User;

class {{Class}}Policy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, {{Class}} \${{variable}}): bool
    {
        return true;
    }
}
`
  },
  {
    id: 'seeder',
    label: 'Seeder',
    category: 'База данных',
    icon: '🌱',
    relativePath: 'database/seeders/{{Class}}Seeder.php',
    requiresClassName: true,
    content: `<?php

namespace Database\\Seeders;

use Illuminate\\Database\\Seeder;

class {{Class}}Seeder extends Seeder
{
    public function run(): void
    {
        //
    }
}
`
  },
  {
    id: 'factory',
    label: 'Factory',
    category: 'База данных',
    icon: '🏭',
    relativePath: 'database/factories/{{Class}}Factory.php',
    requiresClassName: true,
    content: `<?php

namespace Database\\Factories;

use App\\Models\\{{Class}};
use Illuminate\\Database\\Eloquent\\Factories\\Factory;

class {{Class}}Factory extends Factory
{
    protected $model = {{Class}}::class;

    public function definition(): array
    {
        return [];
    }
}
`
  },
  {
    id: 'job',
    label: 'Job (очередь)',
    category: 'Очереди',
    icon: '⏱',
    relativePath: 'app/Jobs/{{Class}}Job.php',
    requiresClassName: true,
    content: `<?php

namespace App\\Jobs;

use Illuminate\\Contracts\\Queue\\ShouldQueue;
use Illuminate\\Foundation\\Queue\\Queueable;

class {{Class}}Job implements ShouldQueue
{
    use Queueable;

    public function handle(): void
    {
        //
    }
}
`
  },
  {
    id: 'event',
    label: 'Event',
    category: 'События',
    icon: '📢',
    relativePath: 'app/Events/{{Class}}.php',
    requiresClassName: true,
    content: `<?php

namespace App\\Events;

use Illuminate\\Foundation\\Events\\Dispatchable;
use Illuminate\\Queue\\SerializesModels;

class {{Class}}
{
    use Dispatchable, SerializesModels;
}
`
  },
  {
    id: 'listener',
    label: 'Listener',
    category: 'События',
    icon: '👂',
    relativePath: 'app/Listeners/{{Class}}Listener.php',
    requiresClassName: true,
    content: `<?php

namespace App\\Listeners;

class {{Class}}Listener
{
    public function handle(object $event): void
    {
        //
    }
}
`
  },
  {
    id: 'mail',
    label: 'Mailable',
    category: 'Почта',
    icon: '✉',
    relativePath: 'app/Mail/{{Class}}Mail.php',
    requiresClassName: true,
    content: `<?php

namespace App\\Mail;

use Illuminate\\Bus\\Queueable;
use Illuminate\\Mail\\Mailable;
use Illuminate\\Queue\\SerializesModels;

class {{Class}}Mail extends Mailable
{
    use Queueable, SerializesModels;

    public function build()
    {
        return $this->view('emails.{{variable}}');
    }
}
`
  },
  {
    id: 'notification',
    label: 'Notification',
    category: 'Уведомления',
    icon: '🔔',
    relativePath: 'app/Notifications/{{Class}}Notification.php',
    requiresClassName: true,
    content: `<?php

namespace App\\Notifications;

use Illuminate\\Bus\\Queueable;
use Illuminate\\Notifications\\Notification;

class {{Class}}Notification extends Notification
{
    use Queueable;

    public function via(object $notifiable): array
    {
        return ['mail'];
    }
}
`
  },
  {
    id: 'service',
    label: 'Service класс',
    category: 'Приложение',
    icon: '⚙',
    relativePath: 'app/Services/{{Class}}Service.php',
    requiresClassName: true,
    content: `<?php

namespace App\\Services;

class {{Class}}Service
{
    //
}
`
  },
  {
    id: 'command',
    label: 'Artisan Command',
    category: 'Консоль',
    icon: '⌨',
    relativePath: 'app/Console/Commands/{{Class}}Command.php',
    requiresClassName: true,
    content: `<?php

namespace App\\Console\\Commands;

use Illuminate\\Console\\Command;

class {{Class}}Command extends Command
{
    protected $signature = '{{variable}}:run';
    protected $description = 'Command description';

    public function handle(): int
    {
        return self::SUCCESS;
    }
}
`
  },
  {
    id: 'provider',
    label: 'Service Provider',
    category: 'Приложение',
    icon: '📦',
    relativePath: 'app/Providers/{{Class}}ServiceProvider.php',
    requiresClassName: true,
    content: `<?php

namespace App\\Providers;

use Illuminate\\Support\\ServiceProvider;

class {{Class}}ServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        //
    }
}
`
  }
]

export function getTemplateById(id: string): LaravelTemplate | undefined {
  return LARAVEL_TEMPLATES.find((t) => t.id === id)
}

export function listTemplates(): LaravelTemplate[] {
  return LARAVEL_TEMPLATES
}
