import type {ArchitectureLayerMeta, Category, TermEntry} from '../types';

export const CATEGORIES: readonly Category[] = [
  'Foundations',
  'Prompting',
  'Models',
  'Data',
  'Architecture',
] as const;

export const QUICK_PICK_TERMS: readonly string[] = [
  'Context Window',
  'Fine-Tuning',
  'Hallucination',
  'AI Agent',
  'Prompt Injection',
] as const;

export const ARCHITECTURE_LAYERS: readonly ArchitectureLayerMeta[] = [
  {
    id: 'application-interface',
    altitudeLabel: '36,000 ft',
    name: 'Application & Interface',
    shortRole: 'Where people talk to AI',
    description:
      'Chat apps, search tools, prompts, and workflows that translate human requests into instructions an AI system can act on.',
  },
  {
    id: 'control-generation',
    altitudeLabel: '27,000 ft',
    name: 'Control & Generation',
    shortRole: 'How responses are shaped',
    description:
      'Knobs and guardrails—like temperature, system rules, and retrieval steps—that steer how creative, cautious, or grounded an answer is.',
  },
  {
    id: 'model-core',
    altitudeLabel: '18,000 ft',
    name: 'Model Core',
    shortRole: 'The reasoning engine',
    description:
      'The trained neural network itself (such as a Transformer or LLM) that spots patterns and predicts the next helpful word or action.',
  },
  {
    id: 'data-knowledge',
    altitudeLabel: '9,000 ft',
    name: 'Data & Knowledge',
    shortRole: 'Memory & reference shelves',
    description:
      'External documents, vector databases, and embeddings that give an AI up-to-date facts beyond what it memorized during training.',
  },
  {
    id: 'foundations-tokens',
    altitudeLabel: 'Ground Floor',
    name: 'Foundations & Tokens',
    shortRole: 'The raw building blocks',
    description:
      'Word fragments (tokens), numbers, and probability math that convert messy human language into pieces a computer can process.',
  },
] as const;

const SEED_TIMESTAMP = '2026-01-15T12:00:00.000Z';

export const SEED_TERMS: TermEntry[] = [
  {
    id: 'seed-llm',
    term: 'LLM',
    category: 'Models',
    tags: ['language-model', 'text', 'core'],
    architectureLayer: 'model-core',
    definition:
      'A Large Language Model (LLM) is an AI program trained on huge amounts of text so it can read, write, summarize, and answer questions in plain language.',
    functionExplanation:
      'Think of it like a super-powered autocomplete. When you type a question, the LLM predicts the most helpful next word—and then the next—one piece at a time until a full answer appears.',
    conceptExplanation:
      'Before LLMs, software needed rigid rules for every sentence it might see. By learning general language patterns once, a single LLM can switch effortlessly from drafting emails to explaining medical jargon.',
    bigPicture: {
      example:
        'When you paste meeting notes into a chat assistant and ask for three action items, an LLM reads your notes and writes the summary on the spot.',
      architectureNote:
        'The LLM sits in the Model Core layer at 18,000 ft. Your Prompt enters from the Application layer above, gets broken into Tokens on the Ground Floor, and flows back up as a readable reply.',
    },
    isSeeded: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'seed-rag',
    term: 'RAG',
    category: 'Architecture',
    tags: ['retrieval', 'search', 'grounding'],
    architectureLayer: 'data-knowledge',
    definition:
      'Retrieval-Augmented Generation (RAG) is a technique that lets an AI look up fresh or private documents right before answering your question, instead of relying only on memory.',
    functionExplanation:
      'It works like an open-book exam. First, a search step finds the most relevant paragraphs from your files; then those snippets are handed to the AI alongside your question so it can quote real facts.',
    conceptExplanation:
      'Regular AI models freeze their knowledge when training ends and can guess when unsure. RAG solves both problems by pairing AI language fluency with up-to-date, verifiable sources.',
    bigPicture: {
      example:
        'A company support bot uses RAG to search today’s return-policy PDF before answering a customer, ensuring the answer matches current rules rather than outdated internet trivia.',
      architectureNote:
        'RAG bridges the Data & Knowledge layer (9,000 ft) and the Model Core (18,000 ft), pulling trusted passages via Embeddings before the Control layer formats the final answer.',
    },
    isSeeded: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'seed-token',
    term: 'Token',
    category: 'Foundations',
    tags: ['text-units', 'pricing', 'context'],
    architectureLayer: 'foundations-tokens',
    definition:
      'A token is a small chunk of text—roughly three-quarters of an English word—that AI models use as their basic unit for reading, thinking, and billing.',
    functionExplanation:
      'Common words like "apple" are usually one token, while longer or unusual words like "unbelievable" get split into two or three pieces. Every message you send and receive is converted into numbered tokens before the model reads it.',
    conceptExplanation:
      'Computers cannot process raw letters directly; they need consistent building blocks. Tokens give AI a compact vocabulary so it can handle new words, punctuation, and multiple languages smoothly.',
    bigPicture: {
      example:
        'If an AI tool says it has a 100,000-token limit, that means your conversation plus any uploaded document can total roughly 75,000 words before older details drop out.',
      architectureNote:
        'Tokens live on the Ground Floor (Foundations & Tokens). Every prompt, retrieved document, and reply passes through tokenization before the Model Core can do any work.',
    },
    isSeeded: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'seed-temperature',
    term: 'Temperature',
    category: 'Prompting',
    tags: ['creativity', 'settings', 'sampling'],
    architectureLayer: 'control-generation',
    definition:
      'Temperature is a dial (usually between 0 and 1) that controls how predictable or adventurous an AI is when choosing its next words.',
    functionExplanation:
      'At a low temperature near 0, the AI almost always picks the safest, most obvious wording—great for facts or math. Turning temperature up lets it take creative detours and explore surprising phrasing.',
    conceptExplanation:
      'Because language models calculate odds for thousands of possible next words, temperature adjusts how sharply those odds are weighted without changing the underlying model.',
    bigPicture: {
      example:
        'A legal contract analyzer runs at temperature 0.1 so it never improvises clauses, while a brainstorming app uses 0.8 to suggest varied taglines.',
      architectureNote:
        'Temperature operates in the Control & Generation layer (27,000 ft), sitting just above the Model Core to shape how raw word probabilities turn into finished prose.',
    },
    isSeeded: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'seed-embeddings',
    term: 'Embeddings',
    category: 'Data',
    tags: ['vectors', 'similarity', 'search'],
    architectureLayer: 'data-knowledge',
    definition:
      'Embeddings are lists of numbers that capture the meaning of a word, sentence, or image so a computer can tell when two ideas are similar—even if they use different words.',
    functionExplanation:
      'Imagine placing every concept on a giant map where "puppy" sits right next to "dog" and far away from "toaster." Embeddings turn text into map coordinates so search tools match intent rather than exact keywords.',
    conceptExplanation:
      'Traditional search fails when a user types "car trouble" and a manual says "vehicle repair." Embeddings unlock meaning-based search, clustering, and recommendations across massive libraries.',
    bigPicture: {
      example:
        'When you search your note app for "healthy breakfast" and it surfaces a recipe titled "Overnight Oats with Chia," embeddings powered that meaning match.',
      architectureNote:
        'Embeddings anchor the Data & Knowledge layer (9,000 ft), powering RAG lookups and connecting stored documents up to the Model Core.',
    },
    isSeeded: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'seed-transformer',
    term: 'Transformer',
    category: 'Architecture',
    tags: ['attention', 'neural-network', 'llm'],
    architectureLayer: 'model-core',
    definition:
      'A Transformer is the breakthrough neural-network blueprint behind modern AI that reads an entire sentence at once and figures out which words relate most strongly to each other.',
    functionExplanation:
      'Older systems read word by word and often forgot the start of a paragraph. A Transformer uses a spotlight mechanism called "attention" to link pronouns like "it" back to the exact noun mentioned earlier.',
    conceptExplanation:
      'By processing whole passages in parallel instead of one word at a time, Transformers made it practical to train much larger, smarter models on modern hardware.',
    bigPicture: {
      example:
        'In "The trophy didn’t fit in the suitcase because it was too big," a Transformer uses attention to realize "it" refers to the trophy rather than the suitcase.',
      architectureNote:
        'The Transformer architecture is the heart of the Model Core layer (18,000 ft), taking tokenized input from the Ground Floor and feeding finished predictions upward.',
    },
    isSeeded: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'seed-prompt',
    term: 'Prompt',
    category: 'Prompting',
    tags: ['instructions', 'input', 'workflow'],
    architectureLayer: 'application-interface',
    definition:
      'A prompt is the message, question, or set of instructions you give an AI to tell it what you want and how you want the answer formatted.',
    functionExplanation:
      'Just like briefing a helpful coworker, a clear prompt includes your goal, helpful background context, and any formatting rules—like "explain this in three bullet points for a beginner."',
    conceptExplanation:
      'Because general-purpose AI can play many roles, the prompt acts as lightweight programming in plain English—steering tone, depth, and accuracy without touching code.',
    bigPicture: {
      example:
        'Typing "Turn these messy bullet notes into a polite two-paragraph update for my client" is a prompt that shapes both structure and voice.',
      architectureNote:
        'Prompts originate at the 36,000 ft Application & Interface layer, where human intent enters the stack and travels down through Control settings into the Model Core.',
    },
    isSeeded: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
];
