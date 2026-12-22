export const sv = {
  // topnav
  Search: 'Sök',
  FullScreen: 'Helskärm',
  Refresh: 'Uppdatera',
  selected: 'i urval',

  LogIn: 'Logga in',
  LogOut: 'Logga ut',
  SignUp: 'Registrera dig',
  SignIn: 'Logga in',

  // sidenav
  Alerts: 'Larm',
  Heartbeats: 'Hjärtslag',
  Users: 'Användare',
  Groups: 'Grupper',
  Customers: 'Kunder',
  Blackouts: 'Larmpauser',
  Permissions: 'Behörigheter',
  APIKeys: 'API-nycklar',
  Labels: 'Etiketter',
  Searches: 'Sökningar',
  Reports: 'Rapporter',
  More: 'Mer',
  Settings: 'Inställningar',
  Help: 'Hjälp',
  About: 'Om',

  // more
  ChooseDisplayDensity: 'Välj visningstäthet',
  DisplayDensity: 'Visningstäthet',
  Comfortable: 'Luftig',
  Compact: 'Kompakt',
  Panel: 'panel',
  Hide: 'Dölj',
  Show: 'Visa',
  DownloadAsCsv: 'Ladda ner som CSV',

  // Groups store
  UserAddedGroup: 'Användaren lades till i gruppen.',
  UserRemovedGroup: 'Användaren togs bort från gruppen.',

  // Preferences store
  SettingsSaved: 'Inställningarna har sparats.',
  SettingsReset: 'Inställningarna har återställts till standardvärdena.',
  SettingsError: 'Kunde inte hämta användarinställningarna.',

  // Users store
  UserStatusSaved: 'Användarstatusen har sparats.',
  EmailSaved: 'Status för e-postverifiering har sparats.',

  // alert statuses, keyed by the status value from the API
  statuses: {
    open: 'Öppen',
    assign: 'Tilldelad',
    ack: 'Kvitterad',
    shelved: 'Uppskjuten',
    blackout: 'Larmpaus',
    closed: 'Stängd',
    expired: 'Utgången',
    unknown: 'Okänd'
  },

  // operator actions
  Open: 'Öppna',
  Assign: 'Tilldela',
  Ack: 'Kvittera',
  Unack: 'Ångra kvittering',
  Shelve: 'Skjut upp',
  Unshelve: 'Återaktivera',
  Close: 'Stäng',
  Watch: 'Bevaka',
  Unwatch: 'Sluta bevaka',
  AddNote: 'Lägg till anteckning',
  Delete: 'Ta bort',

  // Alert actions
  TextIsRequired: 'Text krävs',
  TextMustBeLessThan: 'Texten får vara högst',
  characters: 'tecken',

  // Alert detail
  AlertId: 'Larm-ID',
  AlertOrNoteId: 'Larm-/antecknings-ID',
  LastReceiveAlertId: 'Senast mottagna larm-ID',
  CreateTime: 'Skapad',
  ReceiveTime: 'Mottagen',
  LastReceiveTime: 'Senast mottagen',
  Customer: 'Kund',
  Service: 'Tjänst',
  Environment: 'Miljö',
  Resource: 'Resurs',
  Event: 'Händelse',
  Correlate: 'Korrelation',
  Group: 'Grupp',
  Severity: 'Allvarlighetsgrad',
  Status: 'Status',
  Value: 'Värde',
  Text: 'Text',
  TrendIndication: 'Trendindikator',
  Timeout: 'Tidsgräns',
  Type: 'Typ',
  DuplicateCount: 'Antal duplikat',
  Repeat: 'Upprepad',
  Origin: 'Ursprung',
  Tags: 'Taggar',
  Attributes: 'Attribut',
  History: 'Historik',
  Data: 'Data',

  Details: 'Detaljer',
  addedNoteOn: 'lade till en anteckning',
  by: 'av',

  // Alert history
  UpdateTime: 'Uppdateringstid',
  Updated: 'Uppdaterad',
  User: 'Användare',

  // Alert list
  Loading: 'Laddar',
  NoDataAvailable: 'Inga data tillgängliga',
  ALL: 'ALLA',
  Description: 'Beskrivning',
  Attribute: 'Attribut',
  TimeoutLeft: 'Tid kvar',
  Dupl: 'Dupl.',
  PrevSeverity: 'Föreg. allvarlighetsgrad',
  Duration: 'Varaktighet',
  LastReceiveId: 'Senast mottagna ID',
  LastNote: 'Senaste anteckning',

  // Alert list filter
  Filters: 'Filter',
  FilterDescription: 'Filtrera resultat genom textsökning',
  AllEnvironments: 'Alla miljöer',
  EnvironmentDescription: 'Välj en eller flera miljöer',
  AllSeverities: 'Alla allvarlighetsgrader',
  SeverityDescription: 'Välj en eller flera allvarlighetsgrader',
  AllStatuses: 'Alla statusar',
  StatusDescription: 'Välj en eller flera statusar',
  AllCustomers: 'Alla kunder',
  CustomerDescription: 'Välj en eller flera kunder',
  AllServices: 'Alla tjänster',
  ServiceDescription: 'Välj en eller flera tjänster',
  AllGroups: 'Alla grupper',
  GroupDescription: 'Välj en eller flera grupper',

  Latest: 'Senaste',
  Hour: '1 timme',
  SixHours: '6 timmar',
  TwelveHours: '12 timmar',
  SelectRange: 'Välj intervall',

  DateTime: 'Datum/tid',
  StartDate: 'Startdatum',
  EndDate: 'Slutdatum',
  Time: 'Tid',
  Apply: 'Verkställ',
  Reset: 'Återställ',

  // API keys
  APIKey: 'API-nyckel',
  Search: 'Sök',
  Customer: 'Kund',
  Scopes: 'Omfång',
  Expires: 'Går ut',
  Active: 'Aktiv',
  Expired: 'Utgången',
  Slow: 'Långsam',

  User: 'Användare',
  LastUsed: 'Senast använd',
  Actions: 'Åtgärder',

  Copy: 'Kopiera',
  Copied: 'Kopierat!',
  NewApiKey: 'Ny API-nyckel',
  EditApiKey: 'Redigera API-nyckel',

  // Blackouts
  ChooseService: 'Välj en eller flera tjänster',
  Start: 'Start',
  End: 'Slut',
  Created: 'Skapad',
  Reason: 'Orsak',
  NewBlackout: 'Ny larmpaus',
  EditBlackout: 'Redigera larmpaus',
  Active: 'Aktiv',
  Pending: 'Väntande',
  Expired: 'Utgången',
  WholeEnvironment: 'Hela miljön',
  AllOrigin: 'Alla larm från ursprunget',

  // Customers
  LookUp: 'Uppslag',
  LookUpDescription: 'Ange inloggningsnamn, Keycloak-roll, GitHub-organisation, GitLab-grupp eller e-postdomän',
  NewCustomer: 'Ny kund',
  EditCustomer: 'Redigera kund',

  // Groups
  AddRemoveUsers: 'Lägg till/ta bort användare',
  Addusers: 'Lägg till användare',
  UsersInGroup: 'Användare i gruppen',
  NumberUsers: 'Antal användare',
  NewGroup: 'Ny grupp',
  EditGroup: 'Redigera grupp',

  // Heartbeats
  Latency: 'Latens',
  Since: 'Sedan',

  // Manifest
  API: 'API',
  OpenGitHub: 'Öppna på GitHub',
  WebUI: 'Webbgränssnitt',
  Build: 'Bygge',
  Date: 'Datum',
  GitRevision: 'Git-revision',
  APIEndpoint: 'API-slutpunkt',

  // Perms
  Role: 'Roll',
  Scope: 'Omfång',
  SystemRole: 'Systemroll',
  NewPermission: 'Ny behörighet',
  EditPermission: 'Redigera behörighet',

  // Preferences
  ApplicationSettings: 'Programinställningar',
  DarkTheme: 'Mörkt tema',
  PlaySounds: 'Spela upp aviseringsljud',
  LanguageSettings: 'Språkinställningar',
  Languages: 'Språk',
  English: 'Engelska',
  French: 'Franska',
  German: 'Tyska',
  Swedish: 'Svenska',
  Turkish: 'Turkiska',
  DateTimeSettings: 'Datum- och tidsinställningar',
  LongDate: 'Långt datumformat',
  MediumDate: 'Medellångt datumformat',
  ShortTime: 'Kort tidsformat',
  DisplayMode: 'Visningsläge',
  UseLocal: 'Använd lokalt datum och lokal tid',
  UseUTC: 'Använd koordinerad universell tid (UTC)',
  AlertSettings: 'Inställningar för larmöversikt',
  ShowAllowedEnvs: 'Visa alltid tillåtna miljöer',
  ShowNotesIcon: 'Visa anteckningsikon',
  ShowNotesHint: 'Visa en ikon bredvid larmstatusen när det finns en operatörsanteckning',
  Font: 'Teckensnitt',
  FontSize: 'Teckenstorlek',
  FontWeight: 'Teckenvikt',
  PageRows: 'Rader per sida',
  rows: 'rader',
  ValueWidth: 'Bredd för värde',
  DescriptionWidth: 'Bredd för beskrivningstext',
  RefreshInterval: 'Uppdateringsintervall',
  seconds: 'sekunder',
  minutes: 'minuter',
  AckTimeout: 'Tidsgräns för kvittering',
  ShelveTimeout: 'Tidsgräns för uppskjutning',
  BlackoutSettings: 'Inställningar för larmpaus',
  BlackoutStartNow: 'Starta larmpauser omedelbart',
  BlackoutPeriod: 'Larmpausperiod',
  hours: 'timmar',

  // Profile
  Profile: 'Profil',
  UserID: 'Användar-ID',
  PrimaryUserID: 'Primärt användar-ID',
  Provider: 'Leverantör',
  EmailVerified: 'E-post verifierad',
  EmailNotVerified: 'E-post ej verifierad',
  Customers: 'Kunder',
  Organizations: 'Organisationer',
  Groups: 'Grupper',
  Roles: 'Roller',
  Scopes: 'Omfång',
  others: 'till',

  // Status
  LastUpdate: 'Senaste uppdatering',
  Uptime: 'Drifttid',
  Metric: 'Mätvärde',
  Type: 'Typ',
  Name: 'Namn',
  Value: 'Värde',
  AvgTime: 'Genomsn. tid',

  // Users
  Active: 'Aktiv',
  Inactive: 'Inaktiv',
  Login: 'Inloggningsnamn',
  Email: 'E-post',
  Verified: 'Verifierad',
  Comment: 'Kommentar',
  VerifiedOrNot: 'Verifierad?',
  LastLogin: 'Senaste inloggning',
  NewUser: 'Ny användare',
  EditUser: 'Redigera användare',

  // Reports
  Top: 'Topp',
  Flapping: 'fladdrande larmkällor',
  Offenders: 'vanligaste larmkällor',
  Standing: 'långvariga larmkällor',
  TopFlappingDescription: 'Larmkällor som snabbt växlar fram och tillbaka och har genererat flest ändringar i allvarlighetsgrad.',
  TopOffendersDescription: 'Ofta förekommande larmkällor som har genererat flest larm och larmduplikat.',
  TopStandingDescription: 'Larmkällor som har haft aktiva larm under en längre tid.',

  Count: 'Antal',
  DuplCount: 'Antal duplikat',
  Services: 'Tjänster',
  Resources: 'Resurser',

  // User Confirm
  Thanks: 'Tack!',
  YouCanNowLogin1: 'Du kan nu',
  YouCanNowLogin2: 'logga in.',
  EmailConfirmFailed: 'Det gick inte att bekräfta din e-postadress.',
  TryAgain: 'Försök igen',

  // User Forgot
  ResetLink: 'Ange din e-postadress så skickar vi en återställningslänk',
  AlreadyHaveAccount: 'Har du redan ett konto?',
  CheckEmail: 'Kontrollera din e-post för en återställningslänk...',
  ReturnSignIn: 'Tillbaka till inloggningen',
  ResetEmailSent: 'E-post med återställningslänk har skickats!',

  // User Login
  LoginToContinue: 'Logga in på Alerta för att fortsätta',
  Username: 'Användarnamn',
  Password: 'Lösenord',
  CreateAccount: 'Skapa konto',
  ForgotPassword: 'Glömt lösenord?',
  UnspecifiedProblem: 'Ett fel uppstod.',
  AuthWith: 'Autentiserar med',
  AuthInProgress: 'Autentiserar...',
  AuthNotPossible: 'Det går inte att autentisera',
  AuthProviderUnknown: 'Okänd autentiseringsleverantör',

  // User Logout
  LoggedOut: 'Du har loggats ut.',

  // User Reset
  ChooseNewPassword: 'Välj ett nytt lösenord',
  ConfirmPassword: 'Bekräfta lösenord',
  ResetPassword: 'Återställ lösenord',
  ChangePassword: 'Byt lösenord',
  CurrentPassword: 'Nuvarande lösenord',
  NewPassword: 'Nytt lösenord',
  PasswordChanged: 'Lösenordet har ändrats.',

  // User Signup
  CreateAlertaAccount: 'Skapa ditt Alerta-konto',
  SignUpNotAvailable: 'Registrering är inte tillgänglig just nu',
  FullName: 'Fullständigt namn',
  Min6Char: 'Minst 6 tecken',
  PasswordNotMatch: 'Lösenorden stämmer inte överens',

  // Labels
  scope: 'omfång',
  role: 'roll',
  customer: 'kund',
  group: 'grupp',

  // General
  ConfirmDelete: 'Vill du ta bort det här objektet?',
  Error: 'Fel',
  Send: 'Skicka',
  Required: 'Obligatoriskt',
  Cancel: 'Avbryt',
  Save: 'Spara',
  NoDisplay: 'Tyvärr, inget att visa här :(',
  SearchNoResult1: 'Din sökning efter ',
  SearchNoResult2: 'gav inga träffar.',
  OK: 'OK',

  // ENDS.
}
