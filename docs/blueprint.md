# **App Name**: ZeroGPT

## Core Features:

- Universal Provider Bridge: Establish a hot-swappable connection to Ollama (Local), LM Studio (Local), and Hugging Face (Cloud) via a single user interface toggle for versatile model access.
- Reactive Token Streaming: Render LLM output tokens in real-time to prevent UI lag, ensuring a fluid and responsive user experience during long generations.
- MCP Tool Orchestrator: Enable native support for Model Context Protocol, allowing the LLM to use external tools for actions like reading local files, searching the web, or querying databases, with the LLM acting as the controller.
- Multi-Modal Artifact Display: Provide specialized UI containers for displaying diverse non-text LLM outputs, including integrated Code Sandboxes, Image Previews, and interactive Data Tables.
- Local-First Persistence: Implement automatic synchronization of all 'Stitches' (chat history) to IndexedDB, guaranteeing 100% data privacy, offline access, and fast local retrieval.
- Context Compression Engine: Intelligently summarize older conversation messages to efficiently fit extensive chat histories within the limited context windows of local language models, maintaining conversation coherence.
- WabiSabi Markdown Renderer: A custom Markdown parser tailored for ZeroGPT, supporting advanced features such as LaTeX for mathematical expressions, Mermaid.js for live diagrams, and Prism.js for industrial-themed code syntax highlighting.

## Style Guidelines:

- Primary interactive color: A deep, authoritative digital blue (#265CD9), evoking advanced technology and intellectual depth against a dark interface.
- Background color: A very dark, slightly desaturated bluish-grey (#171A1D), providing a professional, focused, and immersive environment characteristic of secure and industrial tech.
- Accent color: A vibrant, electric cyan (#73DEF6), analogous to the primary but much brighter, used sparingly for highlights, status indicators like the 'Orbital Dock,' and calls to action.
- Headline and body font: 'Inter' (sans-serif) for its modern, machined, and neutral aesthetic, ensuring high readability for both concise and extensive text content within the 'Loom'.
- Code font: 'Source Code Pro' (monospace sans-serif) to complement Prism.js, providing an industry-standard, clean display for all code snippets and programming-related output.
- Utilize minimalist, geometric line-art icons. Designs should be sharp and clean, clearly representing technical functions like connection statuses (e.g., 'Orbital Dock' indicators), provider switches, and MCP tools with precise visual metaphors.
- A 'Focus Zone' with the main chat history ('Loom') consuming 90% of the screen. A floating, minimalist command bar at the bottom includes integrated provider switching (Left Icon) and MCP Skill Manager (Right Icon). A responsive sidebar functions as a slide-over panel on mobile and fixed-narrow on desktop for historical 'Threads'.
- Subtle and efficient animations. Messages fade in with a 'blur-to-clear' effect over 200ms. Token streaming is rendered smoothly in real-time, providing a reactive and seamless visual flow for LLM responses. Sidebar and command bar interactions should be accompanied by gentle, responsive transitions.