import React, { createContext, useState, useContext, ReactNode } from 'react';

type Language = 'en' | 'pt' | 'es';

const dictionary: Record<Language, Record<string, string>> = {
  en: {
    "appTitle": "HireRight",
    "appSubtitle": "AI-Powered Talent Analysis",
    "tagline": "AI Talent Intelligence",
    "jobDescription.title": "Job Protocol",
    "jobDescription.pasteText": "Raw Text",
    "jobDescription.fromUrl": "Scrape URL",
    "jobDescription.uploadFile": "Import Doc",
    "jobDescription.textPlaceholder": "Paste the full job description...",
    "jobDescription.urlPlaceholder": "https://portal.com/vacancy",
    "resume.title": "Candidate Data",
    "resume.pasteText": "Raw Resume",
    "resume.uploadFile": "Upload PDF/DOCX",
    "resume.textPlaceholder": "Paste full professional profile...",
    "buttons.analyzing": "Synthesizing Data...",
    "buttons.analyze": "Initiate Analysis",
    "buttons.clear": "Clear",
    "buttons.resetApp": "Reset System",
    "buttons.generateDecision": "Generate Verdict",
    "buttons.generatingDecision": "Processing Verdict...",
    "buttons.rewriteResume": "Optimize Resume Profile",
    "buttons.rewritingResume": "Rewriting...",
    "buttons.download": "Export Intelligence",
    "buttons.downloadResume": "Save Optimized Doc",
    "buttons.downloadPdf": "Download PDF Report",
    "analysis.title": "Intelligence Report",
    "analysis.loading": "AI Core is cross-referencing documents. Please hold...",
    "error.title": "System Exception",
    "error.apiKey": "Invalid API Key: Please verify your Gemini access credentials.",
    "error.network": "Network Disruption: Could not reach AI synthesis core.",
    "error.quota": "Rate Limit Exceeded: System is cooling down. Wait a minute.",
    "error.parsing": "Document Corruption: Could not parse text from file or URL.",
    "error.missingFields": "Incomplete Data: Both Job and Resume profiles are required.",
    "error.unknown": "Unknown Neural Error occurred.",
    "analysis.placeholder": "Report data will materialize here once synthesis is complete.",
    "analysis.overallFit": "Compatibility Metric",
    "analysis.summary": "Executive Summary",
    "analysis.fitExplanation": "Logical Justification",
    "analysis.compatibilityGaps": "Core Deficiencies",
    "analysis.keyResponsibilities": "Functional Match",
    "analysis.requiredSkills": "Hard Skills Verification",
    "analysis.niceToHaveSkills": "Value-Add Skills",
    "analysis.redFlags": "Critical Warnings",
    "analysis.interviewQuestions": "Strategic Interview Probe",
    "analysis.companyCulture": "Cultural Alignment",
    "analysis.salaryAndBenefits": "Comp & Benefits Analysis",
    "decision.title": "AI Verdict",
    "decision.pros": "Strategic Advantages",
    "decision.cons": "Operational Risks",
    "decision.explanation": "Decision Logic",
    "decision.recommended": "VERDICT: FAVORABLE",
    "decision.notRecommended": "VERDICT: UNFAVORABLE",
    "rewrite.title": "Optimized Strategic Profile",
    "rewrite.loading": "Refining professional narrative...",
    "highlight.enable": "Show Keywords",
    "highlight.disable": "Hide Highlights",
    "status.match": "Verified",
    "status.partial": "Incomplete",
    "status.nomatch": "Null",
    "consistency.title": "Transcript Verification",
    "consistency.placeholder": "Paste the interview transcript...",
    "buttons.analyzeConsistency": "Verify Interview Integrity",
    "consistency.loading": "Validating interview integrity..."
  },
  pt: {
    "appTitle": "HireRight",
    "appSubtitle": "Análise de Talentos com IA",
    "tagline": "Inteligência de Talentos com IA",
    "jobDescription.title": "Protocolo da Vaga",
    "jobDescription.pasteText": "Texto Bruto",
    "jobDescription.fromUrl": "Extrair URL",
    "jobDescription.uploadFile": "Importar Doc",
    "jobDescription.textPlaceholder": "Cole a descrição completa...",
    "jobDescription.urlPlaceholder": "https://portal.com/vaga",
    "resume.title": "Dados do Candidato",
    "resume.pasteText": "Currículo Bruto",
    "resume.uploadFile": "Carregar PDF/DOCX",
    "resume.textPlaceholder": "Cole o perfil profissional completo...",
    "buttons.analyzing": "Sintetizando Dados...",
    "buttons.analyze": "Iniciar Análise",
    "buttons.clear": "Limpar",
    "buttons.resetApp": "Reiniciar Sistema",
    "buttons.generateDecision": "Gerar Veredito",
    "buttons.generatingDecision": "Processando Veredito...",
    "buttons.rewriteResume": "Otimizar Perfil do Currículo",
    "buttons.rewritingResume": "Reescrevendo...",
    "buttons.download": "Exportar Inteligência",
    "buttons.downloadResume": "Salvar Doc Otimizado",
    "buttons.downloadPdf": "Baixar Relatório PDF",
    "analysis.title": "Relatório de Inteligência",
    "analysis.loading": "Núcleo de IA cruzando documentos. Por favor, aguarde...",
    "error.title": "Exceção do Sistema",
    "error.apiKey": "Chave de API Inválida: Verifique suas credenciais de acesso ao Gemini.",
    "error.network": "Interrupção de Rede: Não foi possível conectar ao núcleo de síntese.",
    "error.quota": "Limite de Taxa Excedido: Sistema em resfriamento. Aguarde um minuto.",
    "error.parsing": "Corrupção de Documento: Não foi possível extrair texto do arquivo ou URL.",
    "error.missingFields": "Dados Incompletos: Perfil da Vaga e Currículo são obrigatórios.",
    "error.unknown": "Ocorreu um erro neural desconhecido.",
    "analysis.placeholder": "Os dados do relatório aparecerão aqui após a conclusão da síntese.",
    "analysis.overallFit": "Métrica de Compatibilidade",
    "analysis.summary": "Resumo Executivo",
    "analysis.fitExplanation": "Justificativa Lógica",
    "analysis.compatibilityGaps": "Deficiências Críticas",
    "analysis.keyResponsibilities": "Match Funcional",
    "analysis.requiredSkills": "Verificação de Hard Skills",
    "analysis.niceToHaveSkills": "Habilidades de Valor Agregado",
    "analysis.redFlags": "Alertas Críticos",
    "analysis.interviewQuestions": "Sondas Estratégicas de Entrevista",
    "analysis.companyCulture": "Alinhamento Cultural",
    "analysis.salaryAndBenefits": "Análise de Comp. e Benefícios",
    "decision.title": "Veredito da IA",
    "decision.pros": "Vantagens Estratégicas",
    "decision.cons": "Riscos Operacionais",
    "decision.explanation": "Lógica da Decisão",
    "decision.recommended": "VEREDITO: FAVORÁVEL",
    "decision.notRecommended": "VEREDITO: DESFAVORÁVEL",
    "rewrite.title": "Perfil Estratégico Otimizado",
    "rewrite.loading": "Refinando narrativa profissional...",
    "highlight.enable": "Mostrar Palavras-Chave",
    "highlight.disable": "Ocultar Destaques",
    "status.match": "Verificado",
    "status.partial": "Incompleto",
    "status.nomatch": "Nulo",
    "consistency.title": "Verificação de Transcrição",
    "consistency.placeholder": "Cole a transcrição da entrevista...",
    "buttons.analyzeConsistency": "Validar Integridade da Entrevista",
    "consistency.loading": "Validando consistência da entrevista..."
  },
  es: {
    "appTitle": "HireRight",
    "appSubtitle": "Análisis de Talento con IA",
    "tagline": "Inteligencia de Talento con IA",
    "jobDescription.title": "Protocolo de Vacante",
    "jobDescription.pasteText": "Texto Bruto",
    "jobDescription.fromUrl": "Extraer URL",
    "jobDescription.uploadFile": "Importar Doc",
    "jobDescription.textPlaceholder": "Pegue la descripción completa...",
    "jobDescription.urlPlaceholder": "https://portal.com/vacante",
    "resume.title": "Datos del Candidato",
    "resume.pasteText": "Currículum Bruto",
    "resume.uploadFile": "Cargar PDF/DOCX",
    "resume.textPlaceholder": "Pegue el perfil profesional completo...",
    "buttons.analyzing": "Sintetizando Datos...",
    "buttons.analyze": "Iniciar Análisis",
    "buttons.clear": "Limpiar",
    "buttons.resetApp": "Reiniciar Sistema",
    "buttons.generateDecision": "Generar Veredicto",
    "buttons.generatingDecision": "Procesando Veredicto...",
    "buttons.rewriteResume": "Optimizar Perfil de CV",
    "buttons.rewritingResume": "Reescribiendo...",
    "buttons.download": "Exportar Inteligencia",
    "buttons.downloadResume": "Guardar Doc Optimizado",
    "buttons.downloadPdf": "Bajar Reporte PDF",
    "analysis.title": "Reporte de Inteligencia",
    "analysis.loading": "Núcleo de IA cruzando documentos. Por favor, espere...",
    "error.title": "Excepción del Sistema",
    "error.apiKey": "Clave API inválida: Verifique sus credenciales de Gemini.",
    "error.network": "Interrupción de Red: No se pudo conectar al núcleo.",
    "error.quota": "Límite de Tasa Excedido: Espere un minuto.",
    "error.parsing": "Corrupción de Documento: No se pudo extraer texto.",
    "error.missingFields": "Datos Incompletos: Perfil de Vacante y CV son obligatorios.",
    "error.unknown": "Ocurrió un error neural desconocido.",
    "analysis.placeholder": "Los datos del reporte aparecerán aquí.",
    "analysis.overallFit": "Métrica de Compatibilidad",
    "analysis.summary": "Resumen Ejecutivo",
    "analysis.fitExplanation": "Justificación Lógica",
    "analysis.compatibilityGaps": "Deficiencias Críticas",
    "analysis.keyResponsibilities": "Match Funcional",
    "analysis.requiredSkills": "Verificación de Hard Skills",
    "analysis.niceToHaveSkills": "Habilidades de Valor Añadido",
    "analysis.redFlags": "Alertas Críticas",
    "analysis.interviewQuestions": "Sondas Estratégicas de Entrevista",
    "analysis.companyCulture": "Alineación Cultural",
    "analysis.salaryAndBenefits": "Análisis de Comp. y Beneficios",
    "decision.title": "Veredicto de IA",
    "decision.pros": "Ventajas Estratégicas",
    "decision.cons": "Riesgos Operacionales",
    "decision.explanation": "Lógica de Decisión",
    "decision.recommended": "VEREDICTO: FAVORABLE",
    "decision.notRecommended": "VEREDICTO: DESFAVORABLE",
    "rewrite.title": "Perfil Estratégico Optimizado",
    "rewrite.loading": "Refinando narrativa profesional...",
    "highlight.enable": "Mostrar Palabras Clave",
    "highlight.disable": "Ocultar Destacados",
    "status.match": "Verificado",
    "status.partial": "Incompleto",
    "status.nomatch": "Nulo",
    "consistency.title": "Verificación de Transcripción",
    "consistency.placeholder": "Pegue la transcripción de la entrevista...",
    "buttons.analyzeConsistency": "Validar Integridad de Entrevista",
    "consistency.loading": "Validando consistencia..."
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const getInitialLanguage = (): Language => {
  if (typeof navigator !== 'undefined' && navigator.language) {
    const browserLang = navigator.language.toLowerCase();
    if (browserLang.startsWith('pt')) return 'pt';
    if (browserLang.startsWith('es')) return 'es';
  }
  return 'en';
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(getInitialLanguage());

  const t = (key: string): string => {
    const val = dictionary[language]?.[key];
    if (!val) {
      return dictionary['en']?.[key] || key;
    }
    return val;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslations = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useTranslations must be used within a LanguageProvider');
  }
  return context;
};