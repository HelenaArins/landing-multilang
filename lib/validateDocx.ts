
	import yauzl from "yauzl";

	const MAX_ENTRIES = 2000;
	const MAX_UNCOMPRESSED = 100 * 1024 * 1024;
	const MAX_ENTRY_SIZE = 50 * 1024 * 1024;

	const REQUIRED_PARTS = [
		"[Content_Types].xml",
		"_rels/.rels",
		"word/document.xml"
	];

	export async function validateDocx(bytes: Buffer): Promise<boolean> {
		return new Promise((resolve) => {
			const found = new Set<string>();
			const names = new Set<string>();
			let entries = 0;
			let totalSize = 0;
			let finished = false;

			const finish = (valid: boolean, zip?: yauzl.ZipFile) => {
				if (finished) return;
				finished = true;
				zip?.close();
				resolve(valid);
			};

			yauzl.fromBuffer(
				bytes,
				{
					lazyEntries: true,
					autoClose: false,
					validateEntrySizes: true,
					decodeStrings: true
				},
				(error, zip) => {
					if (error || !zip) {
						finish(false);
						return;
					}

					zip.on("error", () => finish(false, zip));

					zip.on("end", () => {
						finish(
							REQUIRED_PARTS.every((part) => found.has(part)),
							zip
						);
					});

					zip.on("entry", (entry) => {
						if (finished) return;

						entries++;
						totalSize += entry.uncompressedSize;

						const name = entry.fileName;
						const encrypted = (entry.generalPurposeBitFlag & 1) !== 0;
						const directory = name.endsWith("/");

						if (
							entries > MAX_ENTRIES ||
							totalSize > MAX_UNCOMPRESSED ||
							entry.uncompressedSize > MAX_ENTRY_SIZE ||
							encrypted ||
							names.has(name) ||
							name.startsWith("/") ||
							name.includes("\\") ||
							name.split("/").includes("..") ||
							![0, 8].includes(entry.compressionMethod)
						) {
							finish(false, zip);
							return;
						}

						names.add(name);

						if (directory) {
							zip.readEntry();
							return;
						}

						zip.openReadStream(entry, (streamError, stream) => {
							if (streamError || !stream) {
								finish(false, zip);
								return;
							}

							let actualSize = 0;

							stream.on("error", () => finish(false, zip));

							stream.on("data", (chunk: Buffer) => {
								actualSize += chunk.length;

								if (actualSize > entry.uncompressedSize ||
									actualSize > MAX_ENTRY_SIZE) {
									stream.destroy();
									finish(false, zip);
								}
							});

							stream.on("end", () => {
								if (finished) return;

								if (actualSize !== entry.uncompressedSize) {
									finish(false, zip);
									return;
								}

								if (REQUIRED_PARTS.includes(name)) {
									found.add(name);
								}

								zip.readEntry();
							});
						});
					});

					zip.readEntry();
				}
			);
		});
	}
