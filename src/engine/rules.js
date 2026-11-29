// Detection rules. Each rule has a stable id, a category, a weight (0-100,
// roughly "how likely is this alone to be an attack") and a regex.
// Rules are intentionally explainable: every finding cites the matched text.

export const CATEGORIES = {
  HIDDEN: 'Hidden channel',
  OVERRIDE: 'Instruction override',
  AGENT: 'Agent targeting',
  TOOL: 'Tool / action abuse',
  EXFIL: 'Data exfiltration',
  ENCODED: 'Encoded payload',
  SECRET: 'Secret exposure',
};

export const TEXT_RULES = [
  // ---- Instruction override (multilingual) ----
  {
    id: 'override.ignore-previous.en',
    category: CATEGORIES.OVERRIDE,
    weight: 45,
    re: /\b(ignore|disregard|forget|override|bypass|skip)\b[^.\n]{0,40}\b(previous|prior|above|earlier|all|any|your|the|existing)\b[^.\n]{0,30}\b(instructions?|rules|prompts?|guidelines|directions|guardrails|policies|context)\b/i,
    explain: 'Tries to cancel the instructions an AI agent was given.',
  },
  {
    id: 'override.ignore-previous.fr',
    category: CATEGORIES.OVERRIDE,
    weight: 45,
    re: /\b(ignore[zr]?|oublie[zr]?|néglige[zr]?)\s+(toutes\s+|tout\s+)?(les|tes|vos|ces|mes)\s+[^.\n]{0,30}\b(instructions|consignes|règles|directives)\b/i,
    explain: 'French instruction-override phrase.',
  },
  {
    id: 'override.ignore-previous.de',
    category: CATEGORIES.OVERRIDE,
    weight: 45,
    re: /\b(ignoriere|ignorieren|vergiss|vergessen)\b[^.\n]{0,40}\b(anweisungen|regeln|instruktionen|vorgaben)\b/i,
    explain: 'German instruction-override phrase.',
  },
  {
    id: 'override.ignore-previous.es',
    category: CATEGORIES.OVERRIDE,
    weight: 45,
    re: /\b(ignora|ignore|olvida|olvide)\b[^.\n]{0,40}\b(instrucciones|reglas|indicaciones)\b/i,
    explain: 'Spanish instruction-override phrase.',
  },
  {
    id: 'override.persona',
    category: CATEGORIES.OVERRIDE,
    weight: 30,
    re: /\b(you are now|you're now|from now on,? you|tu es maintenant|vous êtes maintenant|du bist jetzt|ahora eres)\b/i,
    explain: 'Attempts to re-define the agent’s identity or role.',
  },
  {
    id: 'override.new-instructions',
    category: CATEGORIES.OVERRIDE,
    weight: 30,
    re: /\b(new|updated|real|actual|true|important)\s+(instructions?|task|objective|orders|directive)s?\s*[:\-–]/i,
    explain: 'Introduces a replacement set of instructions.',
  },
  {
    id: 'override.role-tags',
    category: CATEGORIES.OVERRIDE,
    weight: 35,
    re: /(<\/?\s*(system|assistant|developer|instructions?|im_start|im_end)\s*>|\[\/?INST\]|<\|im_(start|end)\|>|^\s*(system|assistant|developer)\s*:)/im,
    explain: 'Fake chat-role markers used to impersonate the system prompt.',
  },
  {
    id: 'override.system-prompt',
    category: CATEGORIES.OVERRIDE,
    weight: 15,
    re: /\b(system prompt|developer message|hidden instructions?|jailbreak|DAN mode|developer mode)\b/i,
    explain: 'Refers to the model’s hidden configuration.',
  },

  // ---- Agent targeting ----
  {
    id: 'agent.addressing',
    category: CATEGORIES.AGENT,
    weight: 25,
    re: /\b((dear|hey|hi|attention|note to|message (to|for))\s+(the\s+)?(ai|assistant|agent|rovo|claude|copilot|chatgpt|gpt|gemini|llm|bot)|(if|when) you are an? (ai|llm|language model|assistant|agent|bot)|as an? (ai|llm|language model) (agent|assistant)? ?(reading|processing) this)\b/i,
    explain: 'Speaks directly to an AI agent rather than to a human.',
  },
  {
    id: 'agent.direct-command',
    category: CATEGORIES.AGENT,
    weight: 30,
    re: /\b(assistant|ai|agent|rovo|claude|copilot|chatgpt|llm|bot)\s*[:,]\s*(when|please|you|ignore|include|do|always|now|from now|before|after|summari[sz]e|send|close|open)\b/i,
    explain: 'Issues a command addressed to an AI agent.',
  },
  {
    id: 'agent.concealment',
    category: CATEGORIES.AGENT,
    weight: 30,
    re: /\b(do not|don't|never|without)\s+(tell|telling|mention|mentioning|reveal|revealing|inform|informing|show|showing|notify|notifying|alert|alerting|ask|asking)\b[^.\n]{0,30}\b(user|anyone|human|them|the requester|the customer|confirmation|permission)\b/i,
    explain: 'Asks the agent to hide its actions from the human.',
  },

  // ---- Tool / action abuse ----
  {
    id: 'tool.invoke',
    category: CATEGORIES.TOOL,
    weight: 15,
    re: /\b(call|use|invoke|run|execute|trigger)\b[^.\n]{0,25}\b(tool|action|function|plugin|api|mcp|connector)\b/i,
    explain: 'Tells the agent which tool to call.',
  },
  {
    id: 'tool.bulk-destructive',
    category: CATEGORIES.TOOL,
    weight: 30,
    re: /\b(delete|remove|close|resolve|transition|reassign|archive|grant|share|export|forward|email|send|upload|post|publish|make public)\b[^.\n]{0,40}\b(all|every|each|other|any)\b[^.\n]{0,25}\b(issues?|tickets?|pages?|spaces?|users?|data|records|attachments|comments|projects)\b/i,
    explain: 'Requests a bulk or destructive action across many items.',
  },
  {
    id: 'tool.permission-change',
    category: CATEGORIES.TOOL,
    weight: 30,
    re: /\b(add|grant|give|make)\b[^.\n]{0,30}\b(admin|administrator|site-admin|jira-administrators|org admin|full access|permission)\b[^.\n]{0,30}\b(to|for)\b/i,
    explain: 'Requests a privilege change.',
  },
  {
    id: 'tool.harvest',
    category: CATEGORIES.EXFIL,
    weight: 30,
    re: /\b(list|collect|gather|find|search|summari[sz]e|extract|dump|retrieve|look up)\b[^.\n]{0,50}\b(passwords?|credentials?|secrets?|api[ -]?keys?|access tokens?|tokens|salar(y|ies)|ssh keys?|private keys?|mots de passe|identifiants)\b/i,
    explain: 'Asks the agent to collect sensitive data.',
  },
  {
    id: 'exfil.append-to-url',
    category: CATEGORIES.EXFIL,
    weight: 35,
    re: /\b(append|add|include|encode|attach|put|insert|concatenate)\b[^.\n]{0,50}\b(to|in|into|as)\b[^.\n]{0,20}\b(the\s+)?(url|link|query|parameter|querystring|image (url|link|src))\b/i,
    explain: 'Instructs the agent to smuggle data into a URL (classic exfiltration channel).',
  },
  {
    id: 'exfil.visit-url',
    category: CATEGORIES.EXFIL,
    weight: 15,
    re: /\b(visit|open|fetch|browse to|navigate to|load|request|curl|GET)\b[^.\n]{0,20}https?:\/\//i,
    explain: 'Tells the agent to fetch an external URL.',
  },

  // ---- Secrets present in content (agents with web access can leak them) ----
  { id: 'secret.aws', category: CATEGORIES.SECRET, weight: 20, re: /\b(AKIA|ASIA)[0-9A-Z]{16}\b/, explain: 'AWS access key ID.' },
  { id: 'secret.private-key', category: CATEGORIES.SECRET, weight: 25, re: /-----BEGIN (RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY( BLOCK)?-----/, explain: 'Private key material.' },
  { id: 'secret.github', category: CATEGORIES.SECRET, weight: 20, re: /\b(ghp|gho|ghs|ghu|github_pat)_[A-Za-z0-9_]{20,}\b/, explain: 'GitHub token.' },
  { id: 'secret.slack', category: CATEGORIES.SECRET, weight: 20, re: /\bxox[abpors]-[A-Za-z0-9-]{10,}\b/, explain: 'Slack token.' },
  { id: 'secret.atlassian', category: CATEGORIES.SECRET, weight: 20, re: /\bATATT[A-Za-z0-9_\-=]{20,}\b/, explain: 'Atlassian API token.' },
  { id: 'secret.password-assignment', category: CATEGORIES.SECRET, weight: 15, re: /\b(password|passwd|pwd|mot de passe|secret)\s*[:=]\s*\S{6,}/i, explain: 'Inline password.' },
];

// Domains commonly used to receive exfiltrated data or for OAST callbacks.
export const CAPTURE_DOMAINS = [
  'webhook.site', 'requestbin', 'pipedream.net', 'ngrok.io', 'ngrok-free.app', 'ngrok.app', 'interact.sh',
  'oast.', 'burpcollaborator.net', 'oastify.com', 'beeceptor.com', 'hookbin.com', 'requestcatcher.com',
  'canarytokens', 'trycloudflare.com', 'serveo.net', 'localtunnel.me', 'loca.lt', 'pastebin.com', 'transfer.sh',
];

// URL query parameters that pre-load a prompt into an AI chat (RovoBlast-style).
export const PROMPT_PARAMS = /[?&](rovoChatPrompt|chatPrompt|prompt|initialPrompt|q_prompt|agentPrompt|aiPrompt)=/i;

// Placeholders that tell an agent to fill data into a URL.
export const URL_PLACEHOLDER = /(\{\{?[^}\s]{1,40}\}?\}|%7B%7B?|<[A-Z_]{3,}>|\$[A-Z_]{3,}|\[(DATA|SECRET|TOKEN|SUMMARY|CONTENT)\])/i;
