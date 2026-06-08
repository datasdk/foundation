import { FieldConfig, ResourceConfig } from './resource-config';

const timestamps = ['id', 'created_at', 'updated_at'];

const text = (key: string, label: string, required = false): FieldConfig => ({ key, label, type: 'text', required });
const textarea = (key: string, label: string): FieldConfig => ({ key, label, type: 'textarea' });
const number = (key: string, label: string, required = false): FieldConfig => ({ key, label, type: 'number', required });
const bool = (key: string, label: string): FieldConfig => ({ key, label, type: 'boolean' });
const json = (key: string, label: string): FieldConfig => ({ key, label, type: 'json' });

export const userFields: FieldConfig[] = [
  text('first_name', 'Fornavn', true),
  text('middle_name', 'Mellemnavn'),
  text('last_name', 'Efternavn'),
  { key: 'email', label: 'Email', type: 'email', required: true },
  { key: 'password', label: 'Adgangskode', type: 'password' },
  { key: 'password_confirmation', label: 'Gentag adgangskode', type: 'password' },
  text('type', 'Type'),
  text('image', 'Billede'),
  text('role', 'Rolle'),
  bool('invite', 'Send invitation'),
  bool('send_activation', 'Send aktivering'),
  bool('email_verified', 'Email verificeret')
];

export const roleFields: FieldConfig[] = [
  text('name', 'Navn', true),
  text('guard_name', 'Guard')
];

export const categoryFields: FieldConfig[] = [
  text('name', 'Navn', true),
  text('type', 'Type', true),
  textarea('description', 'Beskrivelse'),
  number('parent_id', 'Overkategori'),
  json('tags', 'Tags')
];

const defaultFields: FieldConfig[] = [
  text('name', 'Navn'),
  text('title', 'Titel'),
  textarea('description', 'Beskrivelse'),
  bool('active', 'Aktiv'),
  json('data', 'Data')
];

const mediaFields: FieldConfig[] = [
  text('name', 'Navn'),
  text('title', 'Titel'),
  text('url', 'URL'),
  text('image', 'Billede'),
  textarea('description', 'Beskrivelse'),
  bool('active', 'Aktiv')
];

const commerceFields: FieldConfig[] = [
  text('name', 'Navn', true),
  text('sku', 'SKU'),
  number('price', 'Pris'),
  text('currency', 'Valuta'),
  textarea('description', 'Beskrivelse'),
  bool('active', 'Aktiv'),
  json('meta', 'Metadata')
];

const taskFields: FieldConfig[] = [
  text('title', 'Titel', true),
  textarea('description', 'Beskrivelse'),
  text('status', 'Status'),
  number('user_id', 'Bruger'),
  number('company_id', 'Virksomhed'),
  json('categories', 'Kategorier'),
  json('specifications', 'Specifikationer')
];

export const ADMIN_RESOURCES: ResourceConfig[] = [
  {
    key: 'users',
    module: 'Core',
    label: 'Bruger',
    pluralLabel: 'Brugere',
    endpoint: '/users',
    routeBase: '/users',
    icon: 'user',
    fields: userFields,
    columns: ['id', 'first_name', 'last_name', 'email', 'type', 'email_verified'],
    searchable: ['first_name', 'last_name', 'email'],
    filters: [
      { key: 'active', label: 'Aktive brugere', field: 'active', operator: '=', value: true },
      { key: 'verified', label: 'Verificerede', field: 'email_verified', operator: '=', value: true },
      { key: 'admins', label: 'Administratorer', field: 'type', operator: '=', value: 'admin' }
    ],
    defaultSort: 'first_name',
    supportsIndex: true,
    supportsSearch: true,
    supportsForceDelete: false
  },
  {
    key: 'roles',
    module: 'Core',
    label: 'Rolle',
    pluralLabel: 'Roller',
    endpoint: '/roles',
    routeBase: '/roles',
    icon: 'shield',
    fields: roleFields,
    columns: ['id', 'name', 'guard_name', 'created_at'],
    searchable: ['name', 'guard_name'],
    filters: [
      { key: 'web', label: 'Web guard', field: 'guard_name', operator: '=', value: 'web' },
      { key: 'api', label: 'API guard', field: 'guard_name', operator: '=', value: 'api' },
      { key: 'admin', label: 'Admin', field: 'name', operator: '=', value: 'admin' },
      { key: 'editor', label: 'Editor', field: 'name', operator: '=', value: 'editor' }
    ],
    defaultSort: 'name',
    supportsRestore: false
  },
  {
    key: 'categories',
    module: 'Core',
    label: 'Kategori',
    pluralLabel: 'Kategorier',
    endpoint: '/categories',
    routeBase: '/categories',
    icon: 'folder',
    fields: categoryFields,
    columns: ['id', 'name', 'type', 'parent_id', 'sorting'],
    searchable: ['name', 'type'],
    filters: [
      { key: 'root', label: 'Rodkategorier', field: 'parent_id', operator: '=', value: null },
      { key: 'typed', label: 'Med type', field: 'type', operator: '!=', value: '' }
    ],
    defaultSort: 'sorting',
    supportsForceDelete: true,
    supportsRestore: true
  },
  ...[
    ['Booking', 'bookable_bookings', 'Bookinger', '/booking/bookable_bookings', 'calendar', defaultFields],
    ['Booking', 'consultants', 'Konsulenter', '/booking/consultants', 'user', userFields],
    ['Calendar', 'calendar', 'Kalender', '/calendar/calendar', 'calendar', [text('title', 'Titel'), textarea('description', 'Beskrivelse'), text('start', 'Start'), text('end', 'Slut'), number('user_id', 'Bruger')]],
    ['Companies', 'companies', 'Virksomheder', '/companies/companies', 'building', [text('name', 'Navn', true), text('vat', 'CVR/VAT'), text('email', 'Email'), text('phone', 'Telefon'), text('website', 'Website'), textarea('description', 'Beskrivelse'), bool('active', 'Aktiv')]],
    ['Companies', 'users', 'Virksomhedsbrugere', '/companies/users', 'user', userFields],
    ['Chat', 'conversations', 'Samtaler', '/chats/conversations', 'message', [text('subject', 'Emne'), number('user_id', 'Bruger'), json('participants', 'Deltagere')]],
    ['Chat', 'members', 'Chat-medlemmer', '/chats/members', 'users', [number('conversation_id', 'Samtale'), number('user_id', 'Bruger'), text('role', 'Rolle')]],
    ['Cron', 'jobs', 'Jobs', '/cron/jobs', 'clock', [text('name', 'Navn'), text('command', 'Kommando'), text('expression', 'Cron'), bool('active', 'Aktiv')]],
    ['Cron', 'failed_jobs', 'Fejlede jobs', '/cron/failed_jobs', 'warning', [text('uuid', 'UUID'), text('queue', 'Queue'), textarea('exception', 'Fejl')]],
    ['Crm', 'users', 'Users', '/crm/users', 'user', userFields],
    ['Developer', 'api', 'API-manager', '/api', 'tool', [text('name', 'Navn'), text('url', 'URL'), text('method', 'Metode'), textarea('description', 'Beskrivelse'), json('payload', 'Payload')]],
    ['Email', 'emails', 'Emails', '/email/emails', 'mail', [text('subject', 'Emne'), { key: 'email', label: 'Email', type: 'email' }, textarea('body', 'Indhold'), text('status', 'Status')]],
    ['Email', 'templates', 'Email-skabeloner', '/email/templates', 'mail', [text('name', 'Navn', true), text('subject', 'Emne'), textarea('html', 'HTML'), textarea('text', 'Tekst')]],
    ['Firebase', 'notifications', 'Notifikationer', '/firebase/notifications', 'bell', [text('title', 'Titel', true), textarea('body', 'Besked'), text('status', 'Status'), text('send_after', 'Send efter'), json('data', 'Data')]],
    ['Firebase', 'drafts', 'Kladder', '/firebase/drafts', 'file', [text('title', 'Titel'), textarea('body', 'Besked'), json('categories', 'Kategorier')]],
    ['Firebase', 'devices', 'Enheder', '/firebase/devices', 'device', [number('user_id', 'Bruger'), text('token', 'Token'), text('platform', 'Platform')]],
    ['Gemini', 'gemini', 'Gemini', '/gemini', 'spark', [textarea('prompt', 'Prompt'), json('context', 'Kontekst')]],
    ['Googlemaps', 'addresses', 'Google Maps adresser', '/googlemaps/addresses', 'map', [text('address', 'Adresse'), text('lat', 'Latitude'), text('lng', 'Longitude')]],
    ['Languages', 'languages', 'Sprog', '/languages/languages', 'globe', [text('name', 'Navn'), text('locale', 'Locale', true), bool('active', 'Aktiv')]],
    ['Media', 'images', 'Billeder', '/media/images', 'image', mediaFields],
    ['Media', 'media', 'Medier', '/media/media', 'image', mediaFields],
    ['Memberships', 'plans', 'Planer', '/memberships/plans', 'card', commerceFields],
    ['Memberships', 'subscriptions', 'Abonnementer', '/memberships/subscriptions', 'card', [number('user_id', 'Bruger'), number('plan_id', 'Plan'), text('status', 'Status'), text('starts_at', 'Starter'), text('ends_at', 'Slutter')]],
    ['Onboarding', 'onboarding', 'Onboarding', '/onboarding/onboarding', 'check', [number('user_id', 'Bruger'), number('company_id', 'Virksomhed'), text('status', 'Status'), json('files', 'Filer')]],
    ['Onboarding', 'badges', 'Badges', '/onboarding/badges', 'badge', [text('name', 'Navn', true), text('icon', 'Ikon'), text('color', 'Farve'), textarea('description', 'Beskrivelse')]],
    ['Proff', 'companies', 'Proff virksomheder', '/proff/companies', 'building', [text('name', 'Navn'), text('vat', 'CVR/VAT'), json('data', 'Data')]],
    ['Redirect', 'redirects', 'Redirects', '/redirect/redirects', 'link', [text('url', 'URL', true), text('target_url', 'Mål-URL', true), text('status_code', 'Statuskode')]],
    ['Redirect', 'device_redirects', 'Device redirects', '/redirect/device_redirects', 'device', [text('url', 'URL'), text('target_url', 'Mål-URL'), text('device', 'Enhed')]],
    ['Reviews', 'users', 'Anmeldelsesbrugere', '/reviews/users', 'star', [number('user_id', 'Bruger'), number('rating', 'Rating'), textarea('comment', 'Kommentar'), text('status', 'Status')]],
    ['Reviews', 'ratings', 'Ratings', '/reviews/user/ratings', 'star', [number('user_id', 'Bruger'), number('rating', 'Rating'), json('meta', 'Metadata')]],
    ['RootAccess', 'login-as-user', 'Login som bruger', '/root-access/loginAsUser', 'key', [number('user_id', 'Bruger'), text('reason', 'Årsag')]],
    ['Shop', 'terms', 'Betingelser', '/shop/terms', 'file', [text('name', 'Navn'), textarea('content', 'Indhold'), bool('active', 'Aktiv')]],
    ['Shop', 'customers', 'Kunder', '/shop/customers', 'user', [text('name', 'Navn'), { key: 'email', label: 'Email', type: 'email' }, text('phone', 'Telefon')]],
    ['Shop', 'orders', 'Ordrer', '/shop/orders', 'cart', [number('customer_id', 'Kunde'), text('status', 'Status'), number('total', 'Total'), json('items', 'Linjer')]],
    ['Shop', 'products', 'Produkter', '/shop/products', 'box', commerceFields],
    ['Sounds', 'sounds', 'Lyde', '/sounds/sounds', 'sound', mediaFields],
    ['Sounds', 'playlists', 'Lyd-playlister', '/sounds/playlists', 'list', [text('name', 'Navn'), textarea('description', 'Beskrivelse'), bool('active', 'Aktiv')]],
    ['Statistics', 'statistics', 'Statistik', '/statistics/statistics', 'chart', [text('name', 'Navn'), text('type', 'Type'), json('data', 'Data')]],
    ['Statistics', 'vote', 'Statistik-stemmer', '/statistics/vote', 'chart', [number('user_id', 'Bruger'), number('value', 'Værdi'), json('meta', 'Metadata')]],
    ['Tasks', 'tasks', 'Opgaver', '/tasks/tasks', 'check', taskFields],
    ['Tasks', 'matches', 'Matches', '/tasks/matches', 'link', [number('task_id', 'Opgave'), number('matched_task_id', 'Match'), text('status', 'Status')]],
    ['Tasks', 'ratings', 'Opgave-ratings', '/tasks/ratings', 'star', [number('task_id', 'Opgave'), number('user_id', 'Bruger'), number('rating', 'Rating'), textarea('comment', 'Kommentar')]],
    ['Tasks', 'ratings_schedules', 'Planlagte ratings', '/tasks/ratings_schedules', 'clock', [number('task_id', 'Opgave'), text('scheduled_at', 'Planlagt'), text('status', 'Status')]],
    ['Tasks', 'favorite', 'Favoritter', '/tasks/favorite', 'star', [number('task_id', 'Opgave'), number('user_id', 'Bruger')]],
    ['Tasks', 'chats', 'Chats', '/tasks/chats', 'message', [number('task_id', 'Opgave'), number('user_id', 'Bruger'), textarea('message', 'Besked')]],
    ['Teams', 'teams', 'Teams', '/teams/teams', 'users', [text('name', 'Navn'), textarea('description', 'Beskrivelse'), text('status', 'Status')]],
    ['Teams', 'applications', 'Team-ansøgninger', '/teams/applications', 'file', [number('user_id', 'Bruger'), number('team_id', 'Team'), text('status', 'Status'), textarea('message', 'Besked')]],
    ['UnderConstruction', 'under_construction', 'Under construction', '/under_construction', 'tool', [text('title', 'Titel'), textarea('message', 'Besked'), bool('active', 'Aktiv')]],
    ['Videos', 'videos', 'Videoer', '/videos/videos', 'video', mediaFields],
    ['Videos', 'playlists', 'Video-playlister', '/videos/playlists', 'list', [text('name', 'Navn'), textarea('description', 'Beskrivelse'), bool('active', 'Aktiv')]],
    ['Virkdata', 'search', 'Virkdata søgning', '/virkdata/search', 'search', [text('query', 'Søgning', true)]],
    ['Wordpress', 'woocommerce', 'WooCommerce orders', '/wordpress/woocommerce/order', 'cart', [text('order_id', 'Ordre-ID'), json('payload', 'Payload')]]
  ].map(([module, key, label, endpoint, icon, fields]) => {
    const moduleName = String(module);
    const resourceName = String(key);
    const resourceKey = `${moduleName.toLowerCase()}.${resourceName}`;
    const specialOnly = new Set([
      'gemini.gemini',
      'googlemaps.addresses',
      'languages.languages',
      'redirect.redirects',
      'redirect.device_redirects',
      'rootaccess.login-as-user',
      'teams.teams',
      'teams.applications',
      'virkdata.search',
      'wordpress.woocommerce'
    ]);

    const singularLabels: Record<string, string> = {
      'booking.bookable_bookings': 'Booking',
      'booking.consultants': 'Konsulent',
      'calendar.calendar': 'Kalender',
      'companies.companies': 'Virksomhed',
      'companies.users': 'Virksomhedsbruger',
      'chat.conversations': 'Samtale',
      'chat.members': 'Chat-medlem',
      'email.emails': 'Email',
      'email.templates': 'Email-skabelon',
      'firebase.notifications': 'Notifikation',
      'firebase.drafts': 'Kladde',
      'firebase.devices': 'Enhed',
      'media.images': 'Billede',
      'media.media': 'Medie',
      'memberships.plans': 'Plan',
      'memberships.subscriptions': 'Abonnement',
      'onboarding.badges': 'Badge',
      'shop.customers': 'Kunde',
      'shop.orders': 'Ordre',
      'shop.products': 'Produkt',
      'sounds.sounds': 'Lyd',
      'sounds.playlists': 'Lyd-playliste',
      'tasks.tasks': 'Opgave',
      'videos.videos': 'Video',
      'videos.playlists': 'Video-playliste'
    };
    const hasActiveField = (fields as FieldConfig[]).some((field) => field.key === 'active');
    const hasStatusField = (fields as FieldConfig[]).some((field) => field.key === 'status');
    const hasUserField = (fields as FieldConfig[]).some((field) => field.key === 'user_id');
    const generatedFilters = [
      ...(hasActiveField ? [{ key: 'active', label: 'Aktive', field: 'active', operator: '=' as const, value: true }] : []),
      ...(hasActiveField ? [{ key: 'inactive', label: 'Inaktive', field: 'active', operator: '=' as const, value: false }] : []),
      ...(hasStatusField ? [{ key: 'open', label: 'Åbne', field: 'status', operator: '=' as const, value: 'open' }] : []),
      ...(hasStatusField ? [{ key: 'done', label: 'Afsluttede', field: 'status', operator: '=' as const, value: 'done' }] : []),
      ...(hasUserField ? [{ key: 'has-user', label: 'Med bruger', field: 'user_id', operator: '!=' as const, value: null }] : [])
    ].slice(0, 5);

    return {
      key: resourceKey,
      module: moduleName,
      label: singularLabels[resourceKey] ?? String(label),
      pluralLabel: String(label),
      endpoint: String(endpoint),
      routeBase: `/modules/${moduleName.toLowerCase()}/${resourceName}`,
      icon: String(icon),
      fields: fields as FieldConfig[],
      columns: [...timestamps, ...(fields as FieldConfig[]).slice(0, 4).map((field) => field.key)].filter((value, index, values) => values.indexOf(value) === index),
      searchable: (fields as FieldConfig[]).filter((field) => ['text', 'email', 'textarea'].includes(field.type)).map((field) => field.key),
      filters: generatedFilters,
      defaultSort: 'id',
      defaultDirection: 'desc',
      supportsIndex: !specialOnly.has(resourceKey),
      supportsSearch: !specialOnly.has(resourceKey),
      supportsCreate: !specialOnly.has(resourceKey),
      supportsEdit: !specialOnly.has(resourceKey),
      supportsDelete: !specialOnly.has(resourceKey),
      supportsForceDelete: !specialOnly.has(resourceKey)
    } satisfies ResourceConfig;
  })
];
