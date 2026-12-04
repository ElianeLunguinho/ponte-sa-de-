# Ponte Saúde — Sistema de Agendamento e Continuidade Hospitalar

Aplicação front-end em **React + Vite** desenvolvida com foco operacional e técnico em **Cibersegurança, Resposta a Incidentes (Simulação Kaonashi)** e **Continuidade de Negócios Hospitalar** (alinhada a NIST SP 800-61 e ISO 22301).

> **Aviso de Privacidade:** Todos os pacientes, prontuários, unidades, profissionais e indicadores técnicos presentes neste projeto são **100% fictícios e anonimizados**.

## Funcionalidades Implementadas

- **Identidade Visual & Tema Haku (`src/tema-haku.css`)**:
  - Paleta oficial Haku + tokens críticos do incidente **Kaonashi**.
  - Alternância nativa entre **Modo Claro** e **Modo Escuro** (`[data-theme="light"]` / `[data-theme="dark"]`) com persistência em `localStorage`.
  - Layout 100% responsivo para desktop, tablet e mobile, com tabelas roláveis horizontalmente e navegação adaptável.
- **Simulação Progressiva de Incidente (Rodadas 0 a 5)**:
  - **Normal**: Agendamento primário totalmente funcional.
  - **Rodada 1 (Detecção & Triagem)**: Restrição de cancelamentos para preservação de evidências; ativação preventiva da contingência.
  - **Rodada 2 (Contenção & Modo Sobrevivência)**: Sistema Primário **genuinamente bloqueado** (`423 Locked`) para impedir propagação; Fila de Contingência ativa para garantir atendimento clínico.
  - **Rodada 3 (Erradicação & Validação de Backups)**: Portão de segurança impede avançar para Recuperação enquanto houver IOCs ativos ou ausência de snapshot pré-T0 validado (SHA-256 + varredura limpa + sandbox).
  - **Rodada 4 (Recuperação Segura & Conciliação)**: Reabertura segura do primário e conciliação **idempotente sem duplicação** da Fila de Contingência.
  - **Rodada 5 (Pós-Incidente & Prevenção)**: Checklist de endurecimento (*hardening*) e exportação completa da Ata.
- **Fila de Contingência & Conciliação sem Duplicidade**:
  - Geração de protocolo sequencial (`CONT-2026-XXXX`), chave de idempotência canônica e hash **SHA-256** via Web Crypto API (`src/utils/crypto.js`).
  - Bloqueio automático contra registros duplicados na criação e durante a conciliação.
- **Linha do Tempo & Ata do Comitê de Crise**:
  - Registro automático de todas as ações, transições, contenções, validações de backup e decisões manuais.
  - Exportação da Ata em **Markdown (`.md`)**, **JSON completo** e **Impressão / PDF**.

## Como Executar Localmente

```bash
npm install
npm run dev
```

Para gerar o build de produção:

```bash
npm run build
npm run preview
```

## Integração com o Back-end (API REST)

O front-end é desacoplado e consome o serviço centralizado em `src/services/api.js` utilizando `import.meta.env.VITE_API_URL`.

1. Copie `.env.example` para `.env` e defina `VITE_API_URL` (ex.: `https://api.exemplo.com/api`).
2. Se `VITE_API_URL` estiver vazia, a aplicação opera em modo de demonstração local com persistência em `localStorage` via `src/services/localStore.js`.
3. Com `VITE_API_URL` configurada, erros de rede e de servidor são exibidos e não são gravados silenciosamente no armazenamento local. O modo local não deve ser usado para dados reais.

> **Segurança:** autenticação, autorização por papel, proteção CSRF (quando aplicável), auditoria confiável e validação das regras de incidente devem ser implementadas e aplicadas pelo back-end. O estado no navegador é editável e não deve ser considerado autoridade.

## Navegação direta

As telas também podem ser abertas diretamente por `/agenda`, `/contingencia`, `/seguranca`, `/comunicacao` e `/exercicio/ata`. O arquivo `vercel.json` aplica o rewrite necessário para as rotas da SPA.

### Contrato de Endpoints Esperados pela API REST

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/estado` | Retorna o snapshot completo (`rodadaAtual`, `agendamentos`, `contingencia`, `iocs`, `evidencias`, `backups`, `comunicacoes`, `prevencao`, `decisoes`, `timeline`) |
| `POST` | `/simulacao/iniciar` | Inicia o incidente Kaonashi (Rodada 1) |
| `POST` | `/simulacao/avancar` | Avança rodada validando portões de contenção/backup (aceita `forceOverride` e `justificativaOverride`) |
| `POST` | `/simulacao/reiniciar` | Restaura estado inicial fictício |
| `POST` | `/agendamentos` | Cria novo agendamento primário (retorna `423` se bloqueado na contenção ou `409` se duplicado) |
| `PATCH` | `/agendamentos/:id` | Atualiza status do agendamento |
| `POST` | `/contingencia` | Registra marcação na Fila de Contingência com chave idempotente e hash SHA-256 |
| `POST` | `/contingencia/conciliar` | Concilia registros pendentes sem duplicação (retorna `{ state, summary }`) |
| `POST` | `/seguranca/iocs/:id/conter` | Marca IOC como contido/erradicado |
| `POST` | `/seguranca/evidencias` | Preserva evidência forense com cadeia de custódia e SHA-256 |
| `POST` | `/seguranca/backups/:id/validar` | Atualiza flags de integridade (`hashVerificado`, `varreduraLimpa`, `testeSandboxOk`) |
| `PATCH` | `/comunicacoes/:id` | Atualiza status e texto de comunicado oficial |
| `PATCH` | `/prevencao/:id` | Alterna conclusão de controle de prevenção de recorrência |
| `POST` | `/decisoes` | Registra nova deliberação formal na Ata |
