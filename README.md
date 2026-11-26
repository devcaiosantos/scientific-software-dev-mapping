# Scientific Software Development Mapping

Pipeline de suporte ao mapeamento sistemático dos processos e metodologias de desenvolvimento de software científico.

## Setup

```bash
yarn install
cp .env.example .env
# Preencha as keys/URLs dos provedores que for usar
```

## Scripts

### Merge IEEE + Scopus

Unifica exports em `data/raw/` e grava o CSV deduplicado:

```bash
yarn merge
```

Saída: `data/processed/estudos_mesclados_unificados.csv`

### Triagem com LLM

Avalia título/abstract com um provedor por execução:

```bash
yarn evaluate --provider gemini --limit 5
yarn evaluate --provider cursor --limit 5
yarn evaluate --provider ollama --model qwen3.6:35b --limit 5
```

Flags úteis:

| Flag | Descrição |
|------|-----------|
| `--provider` | `gemini`, `cursor`, `ollama`, `jev` (implementados); `openai` / `grok` (stubs) |
| `--model` | Override do modelo (`GEMINI_MODEL` / `CURSOR_MODEL` / `OLLAMA_MODEL` / `JEV_MODEL`) |
| `--input` | CSV de entrada (default: `data/processed/estudos_mesclados_unificados.csv`) |
| `--output` | CSV de saída (default: `evaluations_<provider>_<model>.csv`) |
| `--limit N` | Avaliar no máximo N papers |
| `--offset N` | Pular os primeiros N papers do input |
| `--dry-run` | Só lista o que seria avaliado, sem chamar a API |
| `--delay-ms` | Delay entre requests (default: 500) |
| `--retry-zero-confidence` | Reavalia linhas com `confidence=0` (erros de API/parse) |
| `--prompt` | `screening-v1.1` (default), `screening-v2` (alto recall) ou `screening-v3` (todos os CI e nenhum CE) |

O provider `jev` chama a Decision API (`POST /api/v1/systemone`). Defina `JEV_API_KEY` no `.env`. O modelo padrão é `jev-1.13` (build fixa). A confiança 0–100 vem da confiança calibrada da escolha, e o raciocínio registra as probabilidades de INCLUDE, EXCLUDE e UNCERTAIN.

#### Ollama (remoto via SSH tunnel)

No servidor o Ollama deve escutar em `localhost:11434`. Na máquina local:

```bash
ssh -N -L 11434:localhost:11434 usuario@servidor
```

No `.env`:

```bash
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3.6:35b
```

Modelos diferentes geram CSVs diferentes automaticamente, por exemplo:
`data/output/evaluations_ollama_qwen3.6-35b.csv`

A execução faz resume: papers já presentes no CSV de saída (por DOI ou título) são pulados.

## Estrutura

```
data/raw/          exports das bases
data/processed/    CSV unificado
data/output/       avaliações por provedor
docs/              protocolo de pesquisa
src/scripts/       CLIs (merge, evaluate)
src/providers/     adaptadores LLM
```

## Typecheck

```bash
yarn typecheck
```
