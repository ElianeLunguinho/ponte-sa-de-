# Ponte Saúde

Aplicação front-end para simulação de continuidade hospitalar durante um incidente de ransomware. O projeto reúne uma agenda de exames, uma fila manual de contingência e um exercício de mesa baseado no cenário fictício **Kaonashi**.

Desenvolvido com React, Vite e JavaScript. Os dados são fictícios e a aplicação deve ser usada apenas como ambiente de demonstração e treinamento.

**Acesse a aplicação:** [Ponte Saúde](https://ponte-saude-61becvtpj-elianelunguinhos-projects.vercel.app/)

## Funcionalidades

- Agenda de exames com busca, filtros por data, unidade e prioridade, ordenação e atualização de status.
- Registro de novos agendamentos na operação normal.
- Fila de contingência com protocolos sequenciais no formato `CONT-XXXX`.
- Bloqueio da agenda principal durante o incidente.
- Conciliação da fila manual com a agenda recuperada.
- Detecção de duplicidades por paciente/ID, exame, unidade, data e horário.
- Exercício progressivo com quatro rodadas mais o estado inicial de preparação.
- Portões de segurança para contenção de IOC e validação de backup.
- Registro de decisões por rodada com responsável, justificativa, comunicação e pendências.
- Ata do exercício com resumo copiável, exportação CSV e impressão em PDF.
- Temas claro e escuro com persistência no navegador.
- Persistência local em `localStorage`.
- QR Code configurável para compartilhar o endereço da aplicação.

## Cenário de exercício

A simulação começa no estado inicial de preparação e avança pelas seguintes etapas:

| Estado | Rodada | Situação simulada |
| --- | --- | --- |
| Preparação | 0 | Operação estável e revisão dos procedimentos de continuidade |
| Detecção | 1 | Ativação da contingência após o incidente Kaonashi |
| Aumento do impacto | 2 | Agenda restrita e registro manual de atendimentos |
| Suspeita sobre o backup | 3 | Validação obrigatória da integridade antes da retomada |
| Retomada | 4 | Conciliação segura e retorno controlado da agenda |

Na Rodada 2, o exercício exige a contenção de pelo menos um IOC simulado. Na Rodada 3, é necessário validar o backup. Somente com essas condições é possível avançar para a Rodada 4 e conciliar os registros.

## Tecnologias

- React 18
- Vite 6
- JavaScript (ES Modules)
- CSS responsivo
- Lucide React
- Web Storage API
- Fetch API

## Pré-requisitos

- Node.js 18 ou superior
- npm

## Como executar

```bash
npm install
npm run dev
```

A aplicação estará disponível no endereço exibido pelo Vite, normalmente `http://localhost:5173`.

### Build de produção

```bash
npm run build
npm run preview
```

O build final é gerado em `dist/`.

## Configuração

Copie o arquivo de exemplo:

```bash
copy .env.example .env
```

No PowerShell:

```powershell
Copy-Item .env.example .env
```

Variáveis disponíveis:

| Variável | Uso |
| --- | --- |
| `VITE_API_URL` | URL base da API para sincronização remota do estado |
| `VITE_QR_CODE_URL` | URL apresentada no QR Code; por padrão, usa o endereço de produção |

Sem `VITE_API_URL`, o exercício é armazenado integralmente no navegador. Os dados não são enviados para um servidor.

Com `VITE_API_URL` configurada, a aplicação envia o estado completo por `PUT` para:

```text
<VITE_API_URL>/simulation/state
```

O corpo da requisição contém o snapshot do exercício, incluindo rodada, agenda, fila de contingência, contenção de IOC, validação de backup, decisões e plano de ação.

## Estrutura do projeto

```text
src/
  components/       Telas, modais, navegação e componentes visuais
  context/          Estado global da aplicação e serviços ativos
  data/             Dados iniciais e definições das rodadas
  services/         Persistência local e sincronização remota
  utils/            Conciliação, portões do exercício e geração da ata
  App.jsx           Fluxo principal da aplicação
  index.css         Estilos principais
  tema-haku.css     Paleta e tema claro/escuro
```

## Armazenamento

Os dados locais usam a chave `ponte-saude-simulacao-v2`.

O tema usa a chave `ponte-saude-theme`.

Os dados podem ser restaurados pelo botão de redefinição da aplicação ou pela tela da ata.

## Privacidade e uso

Pacientes, profissionais, unidades, registros e indicadores são fictícios. Não utilize informações reais de prontuários, dados pessoais ou documentos clínicos nesta demonstração.

As validações da interface servem ao exercício. Regras reais de segurança, autenticação, autorização e auditoria devem ser implementadas e aplicadas no servidor em uma implantação institucional.
