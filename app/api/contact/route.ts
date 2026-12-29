
import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { quoteSchema } from "@/lib/quoteSchema";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { fileTypeFromBuffer } from "file-type";
import { validateDocx } from "@/lib/validateDocx";

export const runtime = "nodejs";

const BUCKET = "quote-attachments";
const MAX_FILES = 3;
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_REQUEST_SIZE = 32 * 1024 * 1024;

const ALLOWED_TYPES = new Map([
	["application/pdf", ".pdf"],
	["text/plain", ".txt"],
	["application/vnd.openxmlformats-officedocument.wordprocessingml.document", ".docx"]
]);

type TurnstileResult = {
	success: boolean;
	hostname?: string;
	"error-codes"?: string[];
};

async function validateFileContent(file: File): Promise<boolean> {
	const bytes = Buffer.from(await file.arrayBuffer());

	if (file.type === "text/plain") {
		try {
			const decoder = new TextDecoder("utf-8", { fatal: true });
			const content = decoder.decode(bytes);

			return !/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(content);
		} catch {
			return false;
		}
	}

	try {
		const detected = await fileTypeFromBuffer(bytes);

		if (!detected) {
			return false;
		}

		if (file.type === "application/pdf") {
			return detected.mime === "application/pdf";
		}

		if (
			file.type ===
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document"
		) {
			if (
				detected.mime !== file.type &&
				detected.mime !== "application/zip"
			) {
				return false;
			}
		return await validateDocx(bytes);
	}


		return false;
	} catch {
		return false;
	}
}

async function readLimitedRequest(request: Request): Promise<Request> {
	const contentLength = request.headers.get("content-length");

	if (
		contentLength !== null &&
		Number.isFinite(Number(contentLength)) &&
		Number(contentLength) > MAX_REQUEST_SIZE
	) {
		throw new Error("PAYLOAD_TOO_LARGE");
	}

	if (!request.body) {
		throw new Error("EMPTY_REQUEST_BODY");
	}

	const reader = request.body.getReader();
	const chunks: Uint8Array[] = [];
	let totalBytes = 0;

	try {
		while (true) {
			const { done, value } = await reader.read();

			if (done) break;

			totalBytes += value.byteLength;

			if (totalBytes > MAX_REQUEST_SIZE) {
				throw new Error("PAYLOAD_TOO_LARGE");
			}

			chunks.push(value);
		}
	} catch (error) {
		await reader.cancel().catch(() => {});
		throw error;
	} finally {
		reader.releaseLock();
	}

	const body = new Uint8Array(totalBytes);
	let offset = 0;

	for (const chunk of chunks) {
		body.set(chunk, offset);
		offset += chunk.byteLength;
	}

	return new Request(request.url, {
		method: request.method,
		headers: request.headers,
		body
	});
}


export async function POST(request: Request) {
	try {
		const limitedRequest = await readLimitedRequest(request);
		const formData = await limitedRequest.formData();

		const data = quoteSchema.safeParse({
			name: formData.get("name"),
			email: formData.get("email"),
			company: formData.get("company"),
			languagePair: formData.get("languagePair"),
			service: formData.get("service"),
			deadline: formData.get("deadline"),
			description: formData.get("description")
		});

		if (!data.success) {
			return NextResponse.json(
				{ error: "Invalid form data" },
				{ status: 400 }
			);
		}

		const rawFiles = formData.getAll("files");

		// Verificar o erro detalhado na API		
		// if (!data.success) {
		// 	console.error(
		// 		"Quote validation failed:",
		// 		data.error.issues
		// 	);

		// 	return NextResponse.json(
		// 		{
		// 			error: "Invalid form data",
		// 			details: data.error.issues.map((issue) => ({
		// 				field: issue.path.join("."),
		// 				message: issue.message
		// 			}))
		// 		},
		// 		{ status: 400 }
		// 	);
		// }


		// PARA TESTAR O  LIMITE DE ACESSOS  (VIA POST INCLUIR x-test-rate-limit: trueno hearder)
		// if (
		// 	process.env.NODE_ENV === "development" &&
		// 	request.headers.get("x-test-rate-limit") === "true"
		// ) {
		// 	return rateLimitResponse(60);
		// }

		if (
			rawFiles.length > MAX_FILES ||
			rawFiles.some((entry) => !(entry instanceof File))
		) {
			return NextResponse.json(
				{ error: "Invalid attachments" },
				{ status: 400 }
			);
		}

		const files = rawFiles as File[];


		for (const file of files) {
			const extension = ALLOWED_TYPES.get(file.type);

			if (
				!extension ||
				!file.name.toLowerCase().endsWith(extension) ||
				file.size === 0 ||
				file.size > MAX_FILE_SIZE
			) {
				return NextResponse.json(
					{ error: "Invalid attachment type or size" },
					{ status: 400 }
				);
			}

			const validContent = await validateFileContent(file);

			if (!validContent) {
				return NextResponse.json(
					{ error: "Invalid attachment content" },
					{ status: 400 }
				);
			}
		}

		const key = formData.get("idempotencyKey");
		if (typeof key !== "string" ||
			! /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key)) {
			return NextResponse.json({ error: "Invalid idempotency key" }, { status: 400 });
		}

		// Include file contents, not only their names, in the fingerprint.
		const fileFingerprints = [];
		for (const file of files) {
			const bytes = Buffer.from(await file.arrayBuffer());
			fileFingerprints.push({
				name: file.name,
				type: file.type,
				size: file.size,
				sha256: createHash("sha256").update(bytes).digest("hex")
			});
		}
		const requestHash = createHash("sha256")
			.update(JSON.stringify({ data: data.data, files: fileFingerprints }))
			.digest("hex");

		const captchaToken = formData.get("captchaToken");
		const secret = process.env.TURNSTILE_SECRET_KEY;
	
		if (
			typeof captchaToken !== "string" ||
			!captchaToken ||
			!secret
		) {
			return NextResponse.json(
				{ error: "Security verification required" },
				{ status: 400 }
			);
		}

		let verification: Response;

		try {
			verification = await fetch(
				"https://challenges.cloudflare.com/turnstile/v0/siteverify",
				{
					method: "POST",
					body: new URLSearchParams({
						secret,
						response: captchaToken
					}),
					cache: "no-store",
					signal: AbortSignal.timeout(10000)
				}
			);
		} catch {
			return NextResponse.json(
				{ error: "Verification unavailable" },
				{ status: 503 }
			);
		}

		if (!verification.ok) {
			return NextResponse.json(
				{ error: "Verification unavailable" },
				{ status: 503 }
			);
		}

		const result =
			(await verification.json()) as TurnstileResult;

		if (!result.success) {
			console.error(
				"Turnstile verification failed:",
				result["error-codes"] ?? []
			);

			return NextResponse.json(
				{ error: "Invalid CAPTCHA" },
				{ status: 403 }
			);
		}

		const supabase = getSupabaseAdmin();
		const quoteId = crypto.randomUUID();

		const { error: insertError } = await supabase
			.from("quote_requests")
			.insert({
				id: quoteId,
				name: data.data.name,
				email: data.data.email,
				company: data.data.company || null,
				language_pair: data.data.languagePair,
				service: data.data.service,
				deadline: data.data.deadline || null,
				description: data.data.description,
				status: "pending",
				idempotency_key: key,
				request_hash: requestHash,
				processing_status: "processing"
			});

		if (insertError?.code === "23505") {
			const { data: existing, error: lookupError } = await supabase
				.from("quote_requests")
				.select("id, request_hash, processing_status")
				.eq("idempotency_key", key)
				.single();
			if (lookupError || !existing) {
				return NextResponse.json({ error: "Unable to verify request" }, { status: 503 });
			}
			if (existing.request_hash !== requestHash) {
				return NextResponse.json({ error: "Idempotency key reused with different content" }, { status: 409 });
			}
			if (existing.processing_status !== "completed") {
				return NextResponse.json({ error: "Request still processing or failed" }, { status: 409 });
			}
			return NextResponse.json({ message: "Request already received", id: existing.id }, { status: 200 });
		}

		if (insertError) {
			console.error(
				"Quote database insert failed:",
				insertError.code
			);

			return NextResponse.json(
				{ error: "Unable to save request" },
				{ status: 500 }
			);
		}

		const uploadedPaths: string[] = [];

		const attachments: Array<{
			quote_id: string;
			original_name: string;
			storage_path: string;
			mime_type: string;
			file_size: number;
		}> = [];

		const cleanupRequest = async () => {
			if (uploadedPaths.length > 0) {
				const { error } = await supabase.storage.from(BUCKET).remove(uploadedPaths);
				if (error) console.error("Attachment cleanup failed:", error.message);
			}
			const { error } = await supabase.from("quote_requests")
				.update({ processing_status: "failed", updated_at: new Date().toISOString() })
				.eq("id", quoteId);
			if (error) console.error("Quote failure status update failed:", error.code);
		};

		for (const file of files) {
			const extension = ALLOWED_TYPES.get(file.type)!;

			const path =
				`${quoteId}/${crypto.randomUUID()}${extension}`;

			const { error: uploadError } =
				await supabase.storage
					.from(BUCKET)
					.upload(path, file, {
						contentType: file.type,
						upsert: false
					});

			if (uploadError) {
				console.error(
					"Quote attachment upload failed:",
					uploadError.message
				);

				await cleanupRequest();

				return NextResponse.json(
					{ error: "Unable to save attachments" },
					{ status: 500 }
				);
			}

			uploadedPaths.push(path);

			attachments.push({
				quote_id: quoteId,
				original_name: file.name,
				storage_path: path,
				mime_type: file.type,
				file_size: file.size
			});
		}

		if (attachments.length > 0) {
			const { error: metadataError } =
				await supabase
					.from("quote_attachments")
					.insert(attachments);

			if (metadataError) {
				console.error(
					"Quote attachment metadata insert failed:",
					metadataError.code
				);

				await cleanupRequest();

				return NextResponse.json(
					{ error: "Unable to save attachment details" },
					{ status: 500 }
				);
			}
		}

		const { data: completed, error: completionError } = await supabase
			.from("quote_requests")
			.update({ processing_status: "completed", updated_at: new Date().toISOString() })
			.eq("id", quoteId)
			.eq("processing_status", "processing")
			.select("id")
			.single();

		if (completionError || !completed) {
			console.error("Quote completion failed:", completionError?.code);
			// Do not delete successfully uploaded files here: they may need reconciliation.
			return NextResponse.json({ error: "Unable to confirm request" }, { status: 503 });
		}

		return NextResponse.json(
			{
				message: "Request received",
				id: quoteId
			},
			{ status: 201 }
		);

	} catch (error) {		
		if (
			error instanceof Error &&
			error.message === "PAYLOAD_TOO_LARGE"
		) {
			return NextResponse.json(
				{ error: "Request payload too large" },
				{ status: 413 }
			);
		}
		console.error(
			"Quote request failed:",
			error instanceof Error
				? error.message
				: "Unknown error"
		);

		return NextResponse.json(
			{ error: "Unable to process request" },
			{ status: 500 }
		);
	}
}


function rateLimitResponse(retryAfterSeconds = 60) {
	return NextResponse.json(
		{
			error: "RATE_LIMIT_EXCEEDED",
			retryAfter: retryAfterSeconds
		},
		{
			status: 429,
			headers: {
				"Retry-After": String(retryAfterSeconds),
				"Cache-Control": "no-store"
			}
		}
	);
}
