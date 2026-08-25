# katia-google-sincronizador-agenda-medica

# 🩺 Sincronizador de Agenda Médica (Google Apps Script)

Automação em nuvem (*serverless*) que escaneia compromissos de saúde na agenda pessoal do Google Calendar, adiciona o e-mail de trabalho como participante (*guest/attendee*) para espelhar o evento na agenda corporativa e envia um e-mail de resumo com telemetria de cotas.

---

## 🚀 Funcionalidades

- **Varredura Semanal:** Analisa os próximos 7 dias no Google Calendar padrão.
- **Filtro Semântico:** Identifica eventos por palavras-chave (`médico`, `consulta`, `exame`, `dentista`, `terapia`, etc.).
- **Idempotência:** Verifica participantes antes de convidar para evitar duplicidade.
- **Notificação & Métricas:** Envia e-mail de aviso com tempo de execução e monitoramento de cotas diárias gratuitas.
- **Privacidade Total:** Uso de `Script Properties` (variáveis de ambiente) para ocultar e-mails corporativos no código público.

---

## 🛠️ Passo a Passo de Configuração

### 1. Criar o Projeto no Apps Script
1. Acesse [script.google.com](https://script.google.com/) e crie um **Novo projeto**.
2. Cole o código de `Codigo.js` no editor.
3. Crie um arquivo HTML chamado `DOCUMENTACAO.html` e cole o código correspondente.

### 2. Configurar Variável de Ambiente (Segurança)
Para não deixar seu e-mail exposto no código:
1. No menu esquerdo, clique em **Configurações do projeto** (ícone de engrenagem).
2. Vá em **Propriedades do script** (*Script Properties*) > **Adicionar propriedade do script**.
3. Defina:
   - **Propriedade:** `WORK_EMAIL`
   - **Valor:** `seu_email_trabalho@empresa.com`
4. Clique em **Salvar**.

### 3. Configurar Acionador Diário (*Trigger*)
1. No menu esquerdo, clique em **Acionadores** (ícone de relógio).
2. Clique em **+ Adicionar acionador** (canto inferior direito).
3. Selecione a função `sincronizarCompromissosMedicos`.
4. Tipo de evento: **Baseado no tempo** (*Time-driven*) > **Contador diário** (ex: 06:00 às 07:00).
5. Salve e autorize as permissões solicitadas.

---

## 📊 Limites e Cotas (Free Tier)

| Recurso | Limite Google | Consumo Médio |
| :--- | :--- | :--- |
| **Envio de e-mails** | 100 / dia | 1 / dia (quando há novos eventos) |
| **Tempo de Execução** | 6 min / execução | ~ 1 a 2 segundos |
| **Calendar API** | 1.000.000 / dia | 2 a 5 chamadas / execução |
