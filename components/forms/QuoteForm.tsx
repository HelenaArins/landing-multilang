
	"use client";

	import { useRef, useState } from "react";
	import { useForm } from "react-hook-form";
	import { zodResolver } from "@hookform/resolvers/zod";
	import { useDropzone } from "react-dropzone";
	import { Turnstile } from "@marsidev/react-turnstile";
	import { CheckCircle2, CloudUpload, Send, X, FileText } from "lucide-react";
	import { useTranslations } from "next-intl";
  import { AlertCircle } from "lucide-react";
	import {
		quoteSchema,
		type QuoteFormData
	} from "@/lib/quoteSchema";

	export default function QuoteForm() {
		const t = useTranslations("quote");
		const [files, setFiles] = useState<File[]>([]);
		const [captchaToken, setCaptchaToken] = useState("");
		const [status, setStatus] = useState("");
		const [submittedId, setSubmittedId] = useState<string | null>(null);
		const [sending, setSending] = useState(false);
		const turnstileRef = useRef<React.ElementRef<typeof Turnstile>>(null);
		const submittingRef = useRef(false);
    const idempotencyKeyRef = useRef<string | null>(null);
		const completedRef = useRef(false);

		const {
			register,
			handleSubmit,
			reset,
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
		const busy = sending || isSubmitting;


	const { getRootProps, getInputProps, isDragActive } =
		useDropzone({
			multiple: true,
			maxFiles: 3,
			maxSize,
			disabled: busy,
			accept: {
				"application/pdf": [".pdf"],
				"text/plain": [".txt"],
				"application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"]
			},
			onDropAccepted: (acceptedFiles) => {
				const newFiles = acceptedFiles.filter(
					(newFile) =>
						!files.some(
							(existingFile) =>
								existingFile.name === newFile.name &&
								existingFile.size === newFile.size &&
								existingFile.lastModified === newFile.lastModified
						)
				);

				const updatedFiles = [...files, ...newFiles];

				if (updatedFiles.length > 3) {
					setStatus(t("maxFiles"));
					return;
				}

				if (newFiles.length === 0) {
					setStatus(t("duplicateFile"));
					return;
				}

				setFiles(updatedFiles);
				setStatus("");
				idempotencyKeyRef.current = null;
			},
			onDropRejected: () => {
				setStatus(t("invalidFiles"));
			}
		});

    
    function removeFile(indexToRemove: number) {
      if (submittingRef.current) return;

      setFiles((currentFiles) =>
        currentFiles.filter((_, index) => index !== indexToRemove)
      );

      setStatus("");
      idempotencyKeyRef.current = null;
    }

		async function onSubmit(data: QuoteFormData) {
			if (submittingRef.current || completedRef.current) return;

			if (!captchaToken) {
				setStatus(t("captchaRequired"));
				return;
			}

			submittingRef.current = true;
			setSending(true);

			const token = captchaToken;
			setCaptchaToken("");
			setStatus("");

      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current = crypto.randomUUID();
      }
			try {
				const formData = new FormData();

				Object.entries(data).forEach(([key, value]) => {
					if (value !== undefined && value !== null) {
						formData.append(key, String(value));
					}
				});

				formData.append("captchaToken", token);

        formData.append(
          "idempotencyKey",
          idempotencyKeyRef.current!
        );

				files.forEach((file) => {
					formData.append("files", file);
				});

				const response = await fetch("/api/contact", {
					method: "POST",
					body: formData
				});


        if (!response.ok) {
          const result = await response.json().catch(() => null);

          const errorMessages: Record<string, string> = {
            "Invalid attachment content": "invalidAttachmentContent",
            "Invalid attachment type or size": "invalidAttachmentType",
            "Invalid attachments": "invalidAttachments",
            "Invalid CAPTCHA": "invalidCaptcha",
            "Idempotency key reused with different content": "requestConflict",
            "Request still processing or failed": "requestConflict",
            "Request payload too large": "requestTooLarge",
          };

          const translationKey =
            typeof result?.error === "string"
              ? errorMessages[result.error]
              : undefined;

          setStatus(
            translationKey
              ? t(translationKey as Parameters<typeof t>[0])
              : t("submitError")
          );

          return;
        }


				const result = (await response.json()) as {
					id?: string;
					message?: string;
				};

				if (!result.id) {
					throw new Error("Missing request ID");
				}

				completedRef.current = true;
				setSubmittedId(result.id);
				setStatus("");

			} catch {
				setStatus(t("error"));

			} finally {
				setCaptchaToken("");
				turnstileRef.current?.reset();
				submittingRef.current = false;
				setSending(false);
			}
		}

		function startNewRequest() {
			if (submittingRef.current) return;

			reset();
			setFiles([]);
			setStatus("");
			setCaptchaToken("");
			setSubmittedId(null);
			completedRef.current = false;
			turnstileRef.current?.reset();
			idempotencyKeyRef.current = null;
    }

		const fieldClass =
			"w-full rounded-lg border border-sky-800 bg-[#071c2e] px-4 py-3 text-white outline-none focus:border-sky-400";

		if (submittedId) {
			return (
				<div
					role="status"
					className="rounded-2xl border border-sky-800 bg-[#0a2238]/95 p-8 text-center shadow-2xl"
				>
					<CheckCircle2
						size={56}
						className="mx-auto mb-5 text-emerald-400"
					/>

					<h3 className="mb-4 text-2xl font-bold text-white">
						{t("confirmationTitle")}
					</h3>

					<p className="mb-6 text-slate-300">
						{t("confirmationDescription")}
					</p>

					<div className="mb-6 rounded-lg bg-[#071c2e] p-4">
						<p className="mb-2 text-sm text-slate-400">
							{t("referenceNumber")}
						</p>
						<p className="break-all font-mono text-sm text-sky-300">
							{submittedId}
						</p>
					</div>

					<button
						type="button"
						onClick={startNewRequest}
						className="w-full rounded-lg bg-gradient-to-r from-sky-600 to-sky-400 px-6 py-4 font-bold text-slate-950 transition hover:brightness-110"
					>
						{t("newRequest")}
					</button>
				</div>
			);
		}

		return (
			<form
				onSubmit={handleSubmit(onSubmit)}
				className="rounded-2xl border border-sky-800 bg-[#0a2238]/95 p-6 shadow-2xl md:p-8"
        onChange={() => {
            if (!submittingRef.current) {
              idempotencyKeyRef.current = null;
            }
          }}
			  >
				<h3 className="mb-6 text-2xl font-bold text-white">
					{t("formTitle")}
				</h3>

				<div className="grid gap-5 md:grid-cols-2">
					<label className="text-sm text-slate-200">
						{t("name")} *
						<input
							{...register("name")}
							disabled={busy}
							className={fieldClass}
						/>
						{errors.name && (
							<span className="text-red-300">
								{t("invalidField")}
							</span>
						)}
					</label>

					<label className="text-sm text-slate-200">
						{t("email")} *
						<input
							type="email"
							{...register("email")}
							disabled={busy}
							className={fieldClass}
						/>
						{errors.email && (
							<span className="text-red-300">
								{t("invalidField")}
							</span>
						)}
					</label>

					<label className="text-sm text-slate-200">
						{t("company")}
						<input
							{...register("company")}
							disabled={busy}
							className={fieldClass}
						/>
					</label>

					<label className="text-sm text-slate-200">
						{t("languagePair")} *
						<select
							{...register("languagePair")}
							defaultValue=""
							disabled={busy}
							className={fieldClass}
						>
							<option value="" disabled>
								{t("select")}
							</option>
							{["en-pt", "pt-en", "en-es", "es-en", "pt-es", "es-pt"].map((pair) => (
								<option key={pair} value={pair}>
									{pair.toUpperCase()}
								</option>
							))}
						</select>
						{errors.languagePair && (
							<span className="text-red-300">
								{t("invalidField")}
							</span>
						)}
					</label>

					<label className="text-sm text-slate-200">
						{t("service")} *
						<select
							{...register("service")}
							defaultValue=""
							disabled={busy}
							className={fieldClass}
						>
							<option value="" disabled>
								{t("select")}
							</option>
							<option value="translation">
								{t("translation")}
							</option>
							<option value="revision">
								{t("revision")}
							</option>
							<option value="audiovisual">
								{t("audiovisual")}
							</option>
						</select>
						{errors.service && (
							<span className="text-red-300">
								{t("invalidField")}
							</span>
						)}
					</label>

					<label className="text-sm text-slate-200">
						{t("deadline")}
						<input
							type="date"
							{...register("deadline")}
							disabled={busy}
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
						disabled={busy}
						className={fieldClass}
					/>
					{errors.description && (
						<span className="text-red-300">
							{t("invalidField")}
						</span>
					)}
				</label>

				<div
					{...getRootProps()}
					className={`mt-6 rounded-xl border-2 border-dashed p-8 text-center transition ${
						isDragActive
							? "border-sky-300 bg-sky-900/30"
							: "border-sky-700 hover:bg-sky-900/20"
					} ${busy ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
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
          <div className="mt-4 space-y-2">
            <p className="text-sm text-slate-300">
              {t("attachedFiles")} ({files.length}/3)
            </p>

            {files.map((file, index) => (
              <div
                key={`${file.name}-${file.size}-${file.lastModified}`}
                className="flex items-center justify-between gap-3 rounded-lg border border-sky-800 bg-[#071c2e] px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <FileText
                    size={20}
                    className="shrink-0 text-sky-400"
                  />

                  <div className="min-w-0">
                    <p className="truncate text-sm text-white">
                      {file.name}
                    </p>

                    <p className="text-xs text-slate-400">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  disabled={busy}
                  aria-label={`${t("removeFile")}: ${file.name}`}
                  title={t("removeFile")}
                  className="rounded-lg p-2 text-red-300 transition hover:bg-red-500/10 hover:text-red-200 disabled:opacity-50"
                >
                  <X size={18} />
                </button>
              </div>
            ))}
          </div>
        )}


				{process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
					<div className="mt-6">
						<Turnstile
							ref={turnstileRef}
							siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
							onSuccess={setCaptchaToken}
							onExpire={() => setCaptchaToken("")}
							onError={() => setCaptchaToken("")}
						/>
					</div>
				)}

				<button
					type="submit"
					disabled={busy || !captchaToken}
					className="mt-6 flex w-full items-center justify-center gap-3 rounded-lg bg-gradient-to-r from-sky-600 to-sky-400 px-6 py-4 font-bold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
				>
					{busy ? t("sending") : t("submit")}
					<Send size={18} />
				</button>

        {status && (
          <div
            role="alert"
            aria-live="assertive"
            className="flex items-start gap-3 rounded-lg border border-red-500/60 bg-red-950/50 px-4 py-3 text-red-200"
          >
            <AlertCircle
              size={20}
              className="mt-0.5 shrink-0 text-red-400"
            />

            <p className="text-sm leading-relaxed">
              {status}
            </p>
          </div>
        )}
			</form>
		);
	}
