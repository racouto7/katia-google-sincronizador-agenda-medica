/**
 * Sincroniza compromissos médicos da semana e envia um e-mail de aviso para o trabalho.
 */
function sincronizarCompromissosMedicos() {
  // Obtém o e-mail do cofre seguro sem expor no código público
  const WORK_EMAIL = PropertiesService.getScriptProperties().getProperty('WORK_EMAIL');

  if (!WORK_EMAIL) {
    throw new Error("E-mail corporativo não configurado em Propriedades do Script.");
  }
  
  // Termos para identificar compromissos de saúde
  const PALAVRAS_CHAVE = ["médico", "medico", "consulta", "exame", "dentista", "terapia", "retorno", "oftalmo", "fisio", "psico"];
 
 // Marcação de tempo inicial para cálculo de duração
  const tempoInicio = new Date().getTime();

  let chamadasApiCalendar = 0; // Contador de requisições à API
  
  const hoje = new Date();
  const proximaSemana = new Date();
  proximaSemana.setDate(hoje.getDate() + 7);
  
  // 1. Chamada de leitura de eventos (1 requisição)
  const calendario = CalendarApp.getDefaultCalendar();
  const eventos = calendario.getEvents(hoje, proximaSemana);
  chamadasApiCalendar++;
  
  const eventosSincronizados = [];
  
  eventos.forEach(evento => {
    const titulo = evento.getTitle().toLowerCase();
    const descricao = (evento.getDescription() || "").toLowerCase();
    
    const ehMedico = PALAVRAS_CHAVE.some(termo => titulo.includes(termo) || descricao.includes(termo));
    
    if (ehMedico) {
      const convidados = evento.getGuestList().map(guest => guest.getEmail().toLowerCase());
      
      if (!convidados.includes(WORK_EMAIL.toLowerCase())) {
        // 2. Chamada de escrita / atualização (1 requisição por evento modificado)
        evento.addGuest(WORK_EMAIL);
        chamadasApiCalendar++;
        
        const inicioFormatado = Utilities.formatDate(evento.getStartTime(), "GMT-3", "dd/MM/yyyy 'às' HH:mm");
        const fimFormatado = Utilities.formatDate(evento.getEndTime(), "GMT-3", "HH:mm");
        
        eventosSincronizados.push({
          titulo: evento.getTitle(),
          horario: `${inicioFormatado} - ${fimFormatado}`
        });
        
        Logger.log(`[Ação] Convidado adicionado ao evento: ${evento.getTitle()}`);
      }
    }
  });
  
  // Coleta das métricas de cota e performance
  const tempoFim = new Date().getTime();
  const duracaoSegundos = ((tempoFim - tempoInicio) / 1000).toFixed(2);
  const emailsRestantesHoje = MailApp.getRemainingDailyQuota();
  
  const relatorioMetricas = {
    duracaoSegundos: duracaoSegundos,
    chamadasApiCalendar: chamadasApiCalendar,
    emailsRestantesHoje: emailsRestantesHoje,
    eventosAnalisados: eventos.length,
    eventosModificados: eventosSincronizados.length
  };
  
  // Exibição detalhada no log do Apps Script
  Logger.log("--- RELATÓRIO DE MÉTRICAS & COTAS ---");
  Logger.log(`Tempo de execução: ${duracaoSegundos}s (limite máx por execução: 360s)`);
  Logger.log(`Chamadas à API de Calendário nesta rodada: ${chamadasApiCalendar}`);
  Logger.log(`Eventos totais analisados na semana: ${eventos.length}`);
  Logger.log(`Cota diária de envio de e-mails restante: ${emailsRestantesHoje}`);
  Logger.log("---------------------------------------");
  
  // Se novos eventos foram sincronizados, envia o e-mail com as métricas no rodapé
  if (eventosSincronizados.length > 0) {
    enviarEmailAviso(WORK_EMAIL, eventosSincronizados, relatorioMetricas);
  } else {
    Logger.log("Nenhum novo compromisso médico precisou ser sincronizado.");
  }
}

/**
 * Função auxiliar para envio de notificação incluindo telemetria básica.
 */
function enviarEmailAviso(destinatario, listaEventos, metricas) {
  const assunto = `[Aviso] Novos Compromissos Médicos Sincronizados (${listaEventos.length})`;
  
  let corpoTexto = "Olá,\n\nOs seguintes compromissos médicos foram identificados na sua agenda pessoal e os convites foram enviados:\n\n";
  
  listaEventos.forEach(item => {
    corpoTexto += `• ${item.titulo}\n  Horário: ${item.horario}\n\n`;
  });
  
  corpoTexto += "Por favor, verifique sua agenda corporativa para aceitar os convites.\n\n";
  corpoTexto += "────────────────────────────────────────\n";
  corpoTexto += "Métricas de Execução (Controle de Cota):\n";
  corpoTexto += `• Tempo de processamento: ${metricas.duracaoSegundos}s\n`;
  corpoTexto += `• Requisições ao Calendário: ${metricas.chamadasApiCalendar}\n`;
  corpoTexto += `• Cota restante de e-mails hoje: ${metricas.emailsRestantesHoje}\n`;
  corpoTexto += "────────────────────────────────────────\n";
  corpoTexto += "Atenciosamente,\n Katia Google - Agente de Sincronização";
  
  GmailApp.sendEmail(destinatario, assunto, corpoTexto);
  Logger.log(`E-mail enviado para ${destinatario}`);
}
