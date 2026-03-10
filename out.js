"use strict";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState, useRef, useEffect } from "react";
import { useTranslations } from "./contexts/LanguageContext";
import { analyzeForRecruiter } from "./services/geminiService";
import { parseDocumentFile, parseUrlContent } from "./utils/parsers";
import LoadingSpinner from "./components/LoadingSpinner";
import { FileTextIcon, GlobeIcon, UploadIcon, DownloadIcon, SunIcon, MoonIcon } from "./components/icons";
import { Bot, Cpu, Layers, Terminal, RotateCcw, Trash2 } from "lucide-react";
const App = () => {
  const { t, language, setLanguage } = useTranslations();
  const [jobInputType, setJobInputType] = useState("text");
  const [resumeInputType, setResumeInputType] = useState("text");
  const [jobDescriptionText, setJobDescriptionText] = useState("");
  const [jobDescriptionUrl, setJobDescriptionUrl] = useState("");
  const [jobDescriptionFile, setJobDescriptionFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [interviewTranscript, setInterviewTranscript] = useState("");
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const jobDescriptionFileRef = useRef(null);
  const resumeFileRef = useRef(null);
  const [theme, setTheme] = useState(() => {
    const stored = localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") return stored;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);
  const toggleTheme = () => setTheme((prev) => prev === "light" ? "dark" : "light");
  const handleGlobalReset = () => {
    setJobDescriptionText("");
    setJobDescriptionUrl("");
    setJobDescriptionFile(null);
    setResumeText("");
    setResumeFile(null);
    setAnalysisResult(null);
    setError(null);
  };
  const handleClearJob = () => {
    setJobDescriptionText("");
    setJobDescriptionUrl("");
    setJobDescriptionFile(null);
  };
  const handleClearResume = () => {
    setResumeText("");
    setResumeFile(null);
  };
  const handleAnalyze = async () => {
    if (!jobDescriptionText && !jobDescriptionUrl && !jobDescriptionFile) {
      setError(t("error.missingFields"));
      return;
    }
    setIsLoading(true);
    setAnalysisResult(null);
    setError(null);
    try {
      const jobInput = await getJobInput();
      const resumeInput = await getResumeInput();
      const result = await analyzeForRecruiter(jobInput, resumeInput, language);
      setAnalysisResult(result);
    } catch (e) {
      console.error(e);
      if (e.message?.includes("429")) setError(t("error.quota"));
      else if (e.message?.includes("401") || e.message?.includes("403")) setError(t("error.apiKey"));
      else if (e.message?.includes("network")) setError(t("error.network"));
      else if (e.message?.includes("parsing")) setError(t("error.parsing"));
      else setError(t("error.unknown"));
    } finally {
      setIsLoading(false);
    }
  };
  const getJobInput = async () => {
    if (jobInputType === "text") return { content: jobDescriptionText, format: "text" };
    if (jobInputType === "url") {
      const content = await parseUrlContent(jobDescriptionUrl);
      return { content, format: "text" };
    }
    if (jobInputType === "file" && jobDescriptionFile) return parseDocumentFile(jobDescriptionFile);
    throw new Error("missing");
  };
  const getResumeInput = async () => {
    if (resumeInputType === "text") return { content: resumeText, format: "text" };
    if (resumeInputType === "file" && resumeFile) return parseDocumentFile(resumeFile);
    throw new Error("missing");
  };
  const TabButton = ({ active, onClick, icon: Icon, children }) => /* @__PURE__ */ jsxs(
    "button",
    {
      onClick,
      className: `flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all border-b-2 ${active ? "border-primary text-primary bg-primary/5" : "border-transparent text-zinc-500 hover:text-zinc-400"}`,
      children: [
        /* @__PURE__ */ jsx(Icon, { size: 14 }),
        children
      ]
    }
  );
  return /* @__PURE__ */ jsxs("div", { className: "min-h-screen bg-background text-foreground selection:bg-primary/30 transition-colors duration-300", children: [
    /* @__PURE__ */ jsxs("nav", { className: "h-16 border-b border-border bg-background/50 backdrop-blur-xl sticky top-0 z-50 px-6 flex items-center justify-between", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsx("div", { className: "w-8 h-8 bg-primary rounded-sm flex items-center justify-center text-black shadow-[0_0_15px_rgba(16,185,129,0.4)]", children: /* @__PURE__ */ jsx(Terminal, { size: 18 }) }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h1", { className: "font-black text-lg tracking-tighter uppercase", children: t("appTitle") }),
          /* @__PURE__ */ jsx("p", { className: "text-[10px] text-zinc-500 font-bold uppercase tracking-widest -mt-1", children: t("tagline") })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4", children: [
        /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: handleGlobalReset,
            className: "flex items-center gap-2 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest bg-secondary border border-border rounded-sm hover:border-primary/50 transition-all text-zinc-400 hover:text-foreground",
            children: [
              /* @__PURE__ */ jsx(RotateCcw, { size: 14 }),
              /* @__PURE__ */ jsx("span", { children: t("buttons.resetApp") })
            ]
          }
        ),
        /* @__PURE__ */ jsx("button", { onClick: toggleTheme, className: "w-10 h-10 flex items-center justify-center rounded-sm bg-secondary border border-border hover:border-primary/50 text-zinc-500 hover:text-primary transition-all", children: theme === "dark" ? /* @__PURE__ */ jsx(SunIcon, { size: 18 }) : /* @__PURE__ */ jsx(MoonIcon, { size: 18 }) }),
        /* @__PURE__ */ jsxs("div", { className: "flex bg-secondary p-1 rounded-sm border border-border", children: [
          /* @__PURE__ */ jsx("button", { onClick: () => setLanguage("en"), className: `px-2 py-0.5 text-[10px] font-bold rounded-sm transition-all ${language === "en" ? "bg-primary text-black" : "text-zinc-500 hover:text-foreground"}`, children: "EN" }),
          /* @__PURE__ */ jsx("button", { onClick: () => setLanguage("pt"), className: `px-2 py-0.5 text-[10px] font-bold rounded-sm transition-all ${language === "pt" ? "bg-primary text-black" : "text-zinc-500 hover:text-foreground"}`, children: "PT" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("main", { className: "max-w-[1600px] mx-auto p-6 grid lg:grid-cols-[450px_1fr] gap-8 h-[calc(100vh-64px)] overflow-hidden", children: [
      /* @__PURE__ */ jsxs("aside", { className: "flex flex-col gap-6 overflow-y-auto pr-2 scrollbar-hide", children: [
        /* @__PURE__ */ jsxs("section", { className: "bg-secondary rounded-sm border border-border p-5 space-y-4", children: [
          /* @__PURE__ */ jsxs("header", { className: "flex items-center justify-between border-b border-border pb-3", children: [
            /* @__PURE__ */ jsxs("h2", { className: "text-xs font-black uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2", children: [
              /* @__PURE__ */ jsx(Cpu, { size: 14, className: "text-primary" }),
              " ",
              t("jobDescription.title")
            ] }),
            /* @__PURE__ */ jsxs("button", { onClick: handleClearJob, className: "text-[10px] font-black uppercase tracking-widest text-zinc-600 hover:text-red-500 flex items-center gap-1.5 transition-colors", children: [
              /* @__PURE__ */ jsx(Trash2, { size: 12 }),
              " ",
              t("buttons.clear")
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex gap-4", children: [
            /* @__PURE__ */ jsx(TabButton, { active: jobInputType === "text", onClick: () => setJobInputType("text"), icon: FileTextIcon, children: t("jobDescription.pasteText") }),
            /* @__PURE__ */ jsx(TabButton, { active: jobInputType === "url", onClick: () => setJobInputType("url"), icon: GlobeIcon, children: t("jobDescription.fromUrl") }),
            /* @__PURE__ */ jsx(TabButton, { active: jobInputType === "file", onClick: () => setJobInputType("file"), icon: UploadIcon, children: t("jobDescription.uploadFile") })
          ] }),
          jobInputType === "text" && /* @__PURE__ */ jsx(
            "textarea",
            {
              value: jobDescriptionText,
              onChange: (e) => setJobDescriptionText(e.target.value),
              className: "w-full h-48 bg-background/50 border border-border rounded-sm p-4 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-mono placeholder:text-zinc-500/50",
              placeholder: t("jobDescription.textPlaceholder")
            }
          ),
          jobInputType === "url" && /* @__PURE__ */ jsx(
            "input",
            {
              value: jobDescriptionUrl,
              onChange: (e) => setJobDescriptionUrl(e.target.value),
              className: "w-full bg-background border border-border rounded-sm p-4 text-sm focus:border-primary outline-none transition-all font-mono",
              placeholder: t("jobDescription.urlPlaceholder")
            }
          ),
          jobInputType === "file" && /* @__PURE__ */ jsxs("div", { className: "relative group", children: [
            /* @__PURE__ */ jsx("input", { ref: jobDescriptionFileRef, type: "file", onChange: (e) => setJobDescriptionFile(e.target.files?.[0] || null), className: "hidden", id: "job-file" }),
            /* @__PURE__ */ jsxs("label", { htmlFor: "job-file", className: "flex flex-col items-center justify-center border-2 border-dashed border-border rounded-sm p-8 cursor-pointer hover:border-primary hover:bg-primary/5 transition-all", children: [
              /* @__PURE__ */ jsx(UploadIcon, { size: 24, className: "text-zinc-400 mb-2 group-hover:text-primary" }),
              /* @__PURE__ */ jsx("span", { className: "text-xs font-bold text-zinc-500 group-hover:text-primary", children: jobDescriptionFile ? jobDescriptionFile.name : t("jobDescription.uploadFile") })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("section", { className: "bg-secondary rounded-sm border border-border p-5 space-y-4", children: [
          /* @__PURE__ */ jsxs("header", { className: "flex items-center justify-between border-b border-border pb-3", children: [
            /* @__PURE__ */ jsxs("h2", { className: "text-xs font-black uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2", children: [
              /* @__PURE__ */ jsx(Layers, { size: 14, className: "text-primary" }),
              " ",
              t("resume.title")
            ] }),
            /* @__PURE__ */ jsxs("button", { onClick: handleClearResume, className: "text-[10px] font-black uppercase tracking-widest text-zinc-600 hover:text-red-500 flex items-center gap-1.5 transition-colors", children: [
              /* @__PURE__ */ jsx(Trash2, { size: 12 }),
              " ",
              t("buttons.clear")
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex gap-4", children: [
            /* @__PURE__ */ jsx(TabButton, { active: resumeInputType === "text", onClick: () => setResumeInputType("text"), icon: FileTextIcon, children: t("resume.pasteText") }),
            /* @__PURE__ */ jsx(TabButton, { active: resumeInputType === "file", onClick: () => setResumeInputType("file"), icon: UploadIcon, children: t("resume.uploadFile") })
          ] }),
          resumeInputType === "text" && /* @__PURE__ */ jsx(
            "textarea",
            {
              value: resumeText,
              onChange: (e) => setResumeText(e.target.value),
              className: "w-full h-48 bg-background/50 border border-border rounded-sm p-4 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-mono placeholder:text-zinc-500/50",
              placeholder: t("resume.textPlaceholder")
            }
          ),
          resumeInputType === "file" && /* @__PURE__ */ jsxs("div", { className: "relative group", children: [
            /* @__PURE__ */ jsx("input", { ref: resumeFileRef, type: "file", onChange: (e) => setResumeFile(e.target.files?.[0] || null), className: "hidden", id: "resume-file" }),
            /* @__PURE__ */ jsxs("label", { htmlFor: "resume-file", className: "flex flex-col items-center justify-center border-2 border-dashed border-border rounded-sm p-8 cursor-pointer hover:border-primary hover:bg-primary/5 transition-all", children: [
              /* @__PURE__ */ jsx(UploadIcon, { size: 24, className: "text-zinc-400 mb-2 group-hover:text-primary" }),
              /* @__PURE__ */ jsx("span", { className: "text-xs font-bold text-zinc-500 group-hover:text-primary", children: resumeFile ? resumeFile.name : t("resume.uploadFile") })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx(
          "button",
          {
            onClick: handleAnalyze,
            disabled: isLoading,
            className: "w-full py-4 bg-primary text-black font-black uppercase tracking-widest rounded-sm btn-primary-glow flex items-center justify-center gap-3 disabled:opacity-50",
            children: isLoading ? /* @__PURE__ */ jsx(LoadingSpinner, { className: "w-5 h-5 !border-black" }) : /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(Cpu, { size: 20 }),
              " ",
              t("buttons.analyze")
            ] })
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("article", { className: "bg-secondary/50 rounded-sm border border-border relative overflow-hidden flex flex-col", children: [
        !analysisResult && !isLoading && !error && /* @__PURE__ */ jsxs("div", { className: "flex-1 flex flex-col items-center justify-center text-zinc-500/50 animate-fade-in grayscale", children: [
          /* @__PURE__ */ jsx("div", { className: "mb-6 p-8 rounded-full border border-border border-dashed", children: /* @__PURE__ */ jsx(Bot, { size: 120, strokeWidth: 0.5 }) }),
          /* @__PURE__ */ jsx("p", { className: "text-sm font-black uppercase tracking-[0.3em]", children: t("analysis.placeholder") })
        ] }),
        analysisResult && !isLoading && /* @__PURE__ */ jsx("div", { className: "flex-1 overflow-y-auto p-8 space-y-12 animate-fade-in", children: /* @__PURE__ */ jsxs("header", { className: "grid md:grid-cols-[200px_1fr] gap-8 border-b border-border pb-10", children: [
          /* @__PURE__ */ jsxs("div", { className: "relative flex items-center justify-center w-40 h-40 bg-background rounded-sm border border-border", children: [
            /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
              /* @__PURE__ */ jsx("span", { className: "text-5xl font-black", children: analysisResult.overallFitScore }),
              /* @__PURE__ */ jsx("span", { className: "text-zinc-500 font-bold block text-xs tracking-widest mt-1", children: "PERCENT" })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "absolute inset-2 border-2 border-primary/20 border-t-primary rounded-sm animate-spin-slow" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("h2", { className: "text-3xl font-black tracking-tighter uppercase", children: analysisResult.jobTitle }),
              /* @__PURE__ */ jsx("span", { className: "mt-2 inline-block px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-sm bg-primary/10 text-primary border border-primary/20", children: "Verified Alignment" })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "text-zinc-500 leading-relaxed text-sm font-medium", children: analysisResult.summary }),
            /* @__PURE__ */ jsx("div", { className: "flex gap-4", children: /* @__PURE__ */ jsxs("button", { className: "flex items-center gap-2 px-4 py-2 bg-secondary rounded-sm text-[10px] font-black uppercase tracking-widest hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-border transition-colors", children: [
              /* @__PURE__ */ jsx(DownloadIcon, { className: "w-4 h-4 text-primary" }),
              " ",
              t("buttons.downloadPdf")
            ] }) })
          ] })
        ] }) })
      ] })
    ] })
  ] });
};
export default App;
