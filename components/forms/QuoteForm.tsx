
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDropzone } from "react-dropzone";
import { Turnstile } from "@marsidev/react-turnstile";
import { CloudUpload, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  quoteSchema,
  type QuoteFormData
} from "@/lib/quoteSchema";

export default function QuoteForm() {
  const t = useTranslations("quote");
  const [files, setFiles] = useState<File[]>([]);
  const [captchaToken, setCaptchaToken] = useState("");
  const [status, setStatus] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<QuoteFormData>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      name: "",
      email: "",
      company: "",
      description: "",
      deadline: ""
    }
  });

  const maxSize = 10 * 1024 * 1024;

  const { getRootProps, getInputProps, isDragActive } =
    useDropzone({
      multiple: true,
      maxFiles: 3,
      maxSize,
      accept: {
        "application/pdf": [".pdf"],
        "text/plain": [".txt"],
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"]
      },
      onDropAccepted: (acceptedFiles) => {
        setFiles(acceptedFiles);
        setStatus("");
      },
      onDropRejected: () => {
        setStatus(t("invalidFiles"));
      }
    });

  async function onSubmit(data: QuoteFormData) {
    if (!captchaToken) {
      setStatus(t("captchaRequired"));
      return;
    }

    setStatus("");

    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      formData.append(key, value);
    });

    formData.append("captchaToken", captchaToken);

    files.forEach((file) => {
      formData.append("files", file);
    });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        throw new Error("Request failed");
      }

      setStatus(t("success"));
    } catch {
      setStatus(t("error"));
    }
  }

  const fieldClass =
    "w-full rounded-lg border border-sky-800 bg-[#071c2e] px-4 py-3 text-white outline-none focus:border-sky-400";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-2xl border border-sky-800 bg-[#0a2238]/95 p-6 shadow-2xl md:p-8"
    >
      <h3 className="mb-6 text-2xl font-bold text-white">
        {t("formTitle")}
      </h3>

      <div className="grid gap-5 md:grid-cols-2">

        <label className="text-sm text-slate-200">
          {t("name")} *
          <input
            {...register("name")}
            className={fieldClass}
          />
          {errors.name && (
            <span className="text-red-300">{t("invalidField")}</span>
          )}
        </label>

        <label className="text-sm text-slate-200">
          {t("email")} *
          <input
            type="email"
            {...register("email")}
            className={fieldClass}
          />
          {errors.email && (
            <span className="text-red-300">{t("invalidField")}</span>
          )}
        </label>

        <label className="text-sm text-slate-200">
          {t("company")}
          <input
            {...register("company")}
            className={fieldClass}
          />
        </label>

        <label className="text-sm text-slate-200">
          {t("languagePair")} *
          <select
            {...register("languagePair")}
            defaultValue=""
            className={fieldClass}
          >
            <option value="" disabled>{t("select")}</option>
            {["en-pt", "pt-en", "en-es", "es-en", "pt-es", "es-pt"].map(pair => (
              <option key={pair} value={pair}>
                {pair.toUpperCase()}
              </option>
            ))}
          </select>
          {errors.languagePair && (
            <span className="text-red-300">{t("invalidField")}</span>
          )}
        </label>

        <label className="text-sm text-slate-200">
          {t("service")} *
          <select
            {...register("service")}
            defaultValue=""
            className={fieldClass}
          >
            <option value="" disabled>{t("select")}</option>
            <option value="translation">{t("translation")}</option>
            <option value="revision">{t("revision")}</option>
            <option value="audiovisual">{t("audiovisual")}</option>
          </select>
          {errors.service && (
            <span className="text-red-300">{t("invalidField")}</span>
          )}
        </label>

        <label className="text-sm text-slate-200">
          {t("deadline")}
          <input
            type="date"
            {...register("deadline")}
            className={fieldClass}
          />
        </label>
      </div>

      <label className="mt-5 block text-sm text-slate-200">
        {t("description")} *
        <textarea
          {...register("description")}
          rows={5}
          maxLength={500}
          className={fieldClass}
        />
        {errors.description && (
          <span className="text-red-300">{t("invalidField")}</span>
        )}
      </label>

      <div
        {...getRootProps()}
        className={`mt-6 cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition ${
          isDragActive
            ? "border-sky-300 bg-sky-900/30"
            : "border-sky-700 hover:bg-sky-900/20"
        }`}
      >
        <input {...getInputProps()} />

        <CloudUpload
          size={36}
          className="mx-auto mb-3 text-sky-300"
        />

        <p className="text-sm text-slate-200">
          {t("upload")}
        </p>

        <p className="mt-2 text-xs text-slate-400">
          PDF, DOCX, TXT — 10 MB por arquivo, até 3 arquivos
        </p>
      </div>

      {files.length > 0 && (
        <ul className="mt-3 text-sm text-slate-300">
          {files.map((file) => (
            <li key={file.name}>{file.name}</li>
          ))}
        </ul>
      )}

      {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
        <div className="mt-6">
          <Turnstile
            siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
            onSuccess={setCaptchaToken}
            onExpire={() => setCaptchaToken("")}
            onError={() => setCaptchaToken("")}
          />
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting || !captchaToken}
        className="mt-6 flex w-full items-center justify-center gap-3 rounded-lg bg-gradient-to-r from-sky-600 to-sky-400 px-6 py-4 font-bold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? t("sending") : t("submit")}
        <Send size={18} />
      </button>

      {status && (
        <p role="status" className="mt-4 text-center text-sm text-sky-200">
          {status}
        </p>
      )}
    </form>
  );
}
